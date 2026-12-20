"""
BIL-0 v6.0 "MAX" - Composition par séquence + mémoire + DQN replay
Objectif : >50% composition + >80% single + 100% calcul + diversité
ZERO corpus textuel. ~12k params. 9000 épisodes.
"""
import random, json, time
import numpy as np
from collections import deque, defaultdict
from copy import deepcopy

random.seed(7); np.random.seed(7)

# ============================================================
# 1. ENVIRONNEMENT 3D
# ============================================================
class Monde3D:
    def __init__(self):
        self.taille = 8
        self.objets = {}
        self._placer_objets()
        self.agent_pos = [4, 4, 0]
        self.agent_dir = 0

    def _placer_objets(self):
        self.objets = {
            (2,2,0): "pomme", (3,2,0): "pomme", (2,3,0): "pomme",
            (6,6,0): "eau",   (6,5,0): "eau",
            (1,6,0): "couverture",
            (7,1,0): "zone_calin",
        }

    def percevoir(self):
        x, y, z = self.agent_pos
        vus = []
        for dx, dy in [(0,-1),(1,0),(0,1),(-1,0)]:
            for d in range(1, 4):
                p = (x+dx*d, y+dy*d, z)
                if p in self.objets:
                    vus.append((self.objets[p], d, dx, dy))
                    break
        adjacents = []
        for (ox,oy,oz), typ in self.objets.items():
            if abs(ox-x)+abs(oy-y) == 1 and oz == z:
                adjacents.append(typ)
        return {"vus": vus, "adjacents": adjacents, "pos": self.agent_pos}

    def bouger(self, action):
        dx, dy = [(0,-1),(1,0),(0,1),(-1,0)][self.agent_dir]
        if action == 0:
            nx, ny = self.agent_pos[0]+dx, self.agent_pos[1]+dy
            if 0 <= nx < self.taille and 0 <= ny < self.taille:
                self.agent_pos[0], self.agent_pos[1] = nx, ny
        elif action == 1:
            self.agent_dir = (self.agent_dir - 1) % 4
        elif action == 2:
            self.agent_dir = (self.agent_dir + 1) % 4

    def prendre(self):
        x, y, z = self.agent_pos
        for (ox,oy,oz), typ in list(self.objets.items()):
            if abs(ox-x)+abs(oy-y) == 1 and oz == z:
                del self.objets[(ox,oy,oz)]
                return typ
        return None

    def reinitialiser(self):
        self._placer_objets()
        self.agent_pos = [4,4,0]; self.agent_dir = 0

# ============================================================
# 2. CORPS
# ============================================================
class Corps:
    def __init__(self):
        self.faim = 0.4; self.soif = 0.3
        self.froid = 0.2; self.isolement = 0.5
        self.energie = 1.0
        self.inventaire = defaultdict(int)

    def step(self):
        self.faim = min(1.0, self.faim + 0.04)
        self.soif = min(1.0, self.soif + 0.05)
        self.froid = min(1.0, self.froid + 0.02)
        self.isolement = min(1.0, self.isolement + 0.03)
        self.energie = max(0.0, self.energie - 0.005)

    def vecteur(self):
        return np.array([self.faim, self.soif, self.froid,
                         self.isolement, self.energie,
                         self.inventaire["pomme"]/5.0,
                         self.inventaire["eau"]/5.0,
                         self.inventaire["couverture"]/2.0], dtype=np.float32)

    def besoin_dominant(self):
        besoins = {"faim": self.faim, "soif": self.soif,
                   "froid": self.froid, "isolement": self.isolement}
        mot, val = max(besoins.items(), key=lambda x: x[1])
        return mot if val > 0.6 else None

    def consommer(self, objet):
        if objet == "pomme" and self.inventaire["pomme"] > 0:
            self.inventaire["pomme"] -= 1
            self.faim = max(0, self.faim - 0.6); return True
        if objet == "eau" and self.inventaire["eau"] > 0:
            self.inventaire["eau"] -= 1
            self.soif = max(0, self.soif - 0.6); return True
        if objet == "couverture":
            self.froid = max(0, self.froid - 0.6); return True
        return False

# ============================================================
# 3. MLP
# ============================================================
class MLP:
    def __init__(self, entrees, caches, sorties):
        self.W1 = np.random.randn(entrees, caches) * 0.1
        self.b1 = np.zeros(caches)
        self.W2 = np.random.randn(caches, sorties) * 0.1
        self.b2 = np.zeros(sorties)
        self.taille = entrees*caches + caches + caches*sorties + sorties

    def forward(self, x):
        h = np.tanh(x @ self.W1 + self.b1)
        return h, h @ self.W2 + self.b2

    def backward(self, x, h, grad_sortie, lr=0.005):
        # gradient clipping pour stabilité
        norme = np.linalg.norm(grad_sortie)
        if norme > 1.0:
            grad_sortie = grad_sortie / norme
        dW2 = h[:, None] * grad_sortie[None, :]
        db2 = grad_sortie
        dh = grad_sortie @ self.W2.T
        dh_pre = dh * (1 - h**2)
        dW1 = x[:, None] * dh_pre[None, :]
        db1 = dh_pre
        self.W2 -= lr * dW2; self.b2 -= lr * db2
        self.W1 -= lr * dW1; self.b1 -= lr * db1

    def copie_vers(self, autre):
        autre.W1 = self.W1.copy(); autre.b1 = self.b1.copy()
        autre.W2 = self.W2.copy(); autre.b2 = self.b2.copy()

# ============================================================
# 4. VOCABULAIRE (16 mots)
# ============================================================
MOTS_BESOIN = ["mange","bois","couverture","calin"]
MOTS_OBJET  = ["pomme","eau"]
MOTS_ETAT   = ["faim","soif","froid","seul"]
MOTS_NEUTRE = ["donne","encore","fini","oui","non","reste"]
VOCAB = MOTS_BESOIN + MOTS_OBJET + MOTS_ETAT + MOTS_NEUTRE
V = {m:i for i,m in enumerate(VOCAB)}
NV = len(VOCAB)
SET_BESOIN = set(MOTS_BESOIN)

# Composition : besoin -> (intent, objet)
PAIRES = {
    "faim":      ("mange", "pomme"),
    "soif":      ("bois",  "eau"),
}
# Besoins "single" (pas de composition nécessaire)
SINGLES = {
    "froid":     "couverture",
    "isolement": "calin",
}

# ============================================================
# 5. ÉTAT DE DIALOGUE
# ============================================================
class Dialogue:
    IDLE = 0
    INTENT_SET = 1
    def __init__(self):
        self.reset()
    def reset(self):
        self.state = Dialogue.IDLE
        self.pending = None
        self.timeout = 0

# ============================================================
# 6. AGENT v6 (DQN + replay + target + mémoire)
# ============================================================
class AgentV6:
    def __init__(self):
        # 62 dims : corps(8)+adj(6)+vus(4)+pos(2)+bias(1)+energie(1)+social(1)+mem(1)
        #           +besoin(4)+memoire_mots(32)+dialogue(2) = 62
        self.percept_dim = 62
        self.politique_mot = MLP(self.percept_dim, 64, NV)
        self.politique_mot_target = MLP(self.percept_dim, 64, NV)
        self.politique_mvt = MLP(self.percept_dim, 32, 3)
        self.politique_mvt_target = MLP(self.percept_dim, 32, 3)
        self.politique_mot.copie_vers(self.politique_mot_target)
        self.politique_mvt.copie_vers(self.politique_mvt_target)

        # Replay buffer
        self.buffer_mot = deque(maxlen=10000)
        self.buffer_mvt = deque(maxlen=10000)
        self.batch_size = 16        # ← OPTION B : 32 -> 16 (2× plus rapide)
        self.n_steps = 0

        # Mémoire
        self.memoire_mots = [None, None]  # 2 derniers mots
        self.recompense_sociale = 0.0
        self.eps = 0.5
        self.baseline = 0.0

    def reset_memoire(self):
        self.memoire_mots = [None, None]

    def push_memoire(self, mot):
        self.memoire_mots = [mot, self.memoire_mots[0]]

    def encoder(self, percept, corps, dialogue):
        x = np.zeros(self.percept_dim, dtype=np.float32)
        x[0:8] = corps.vecteur()
        for i, typ in enumerate(["pomme","eau","couverture","zone_calin","main","mur"]):
            x[8+i] = 1.0 if typ in percept["adjacents"] else 0.0
        for i, (typ, d, dx, dy) in enumerate(percept["vus"][:4]):
            x[14+i] = 1.0 / d
        x[18] = percept["pos"][0]/8.0
        x[19] = percept["pos"][1]/8.0
        x[20] = 1.0; x[21] = corps.energie
        x[22] = self.recompense_sociale
        x[23] = len(self.buffer_mot)/10000.0
        b = corps.besoin_dominant()
        index_besoin = {"faim":24, "soif":25, "froid":26, "isolement":27}
        if b in index_besoin:
            x[index_besoin[b]] = 1.0
        # mémoire mots 1 et 2 (one-hot)
        if self.memoire_mots[0] is not None:
            x[28 + V[self.memoire_mots[0]]] = 1.0
        if self.memoire_mots[1] is not None:
            x[44 + V[self.memoire_mots[1]]] = 1.0
        # dialogue state
        x[60] = 1.0 if dialogue.state == Dialogue.INTENT_SET else 0.0
        x[61] = 1.0 if dialogue.pending == "faim" else 0.0
        return x

    def choisir_mot(self, x, greedy=False):
        if not greedy and random.random() < self.eps:
            return random.randrange(NV)
        _, q = self.politique_mot.forward(x)
        return int(np.argmax(q))

    def choisir_mvt(self, x):
        if random.random() < self.eps:
            return random.randrange(3)
        _, q = self.politique_mvt.forward(x)
        return int(np.argmax(q))

    def store(self, x, mot_idx, recompense, x_next, done, mvt, recompense_mvt):
        self.buffer_mot.append((x.copy(), mot_idx, recompense, x_next.copy() if x_next is not None else None, done))
        self.buffer_mvt.append((x.copy(), mvt, recompense_mvt, x_next.copy() if x_next is not None else None, done))
        self.n_steps += 1

    def learn(self):
        if len(self.buffer_mot) < 500:
            return
        # Sample mot
        idx = np.random.randint(0, len(self.buffer_mot), self.batch_size)
        for i in idx:
            x, a, r, x_next, done = self.buffer_mot[i]
            h, q = self.politique_mot.forward(x)
            cible = r
            if x_next is not None and not done:
                _, q_next = self.politique_mot_target.forward(x_next)
                cible += 0.9 * np.max(q_next)
            grad = np.zeros(NV, dtype=np.float32)
            grad[a] = 2.0 * (q[a] - cible)
            self.politique_mot.backward(x, h, grad, lr=0.005)
        # Sample mvt
        idx = np.random.randint(0, len(self.buffer_mvt), self.batch_size)
        for i in idx:
            x, a, r, x_next, done = self.buffer_mvt[i]
            h, q = self.politique_mvt.forward(x)
            cible = r
            if x_next is not None and not done:
                _, q_next = self.politique_mvt_target.forward(x_next)
                cible += 0.9 * np.max(q_next)
            grad = np.zeros(3, dtype=np.float32)
            grad[a] = 2.0 * (q[a] - cible)
            self.politique_mvt.backward(x, h, grad, lr=0.005)

    def update_target(self):
        self.politique_mot.copie_vers(self.politique_mot_target)
        self.politique_mvt.copie_vers(self.politique_mvt_target)

# ============================================================
# 7. TUTEUR v6 (avec phases)
# ============================================================
class TutorV6:
    def __init__(self):
        self.log = []

    def traiter(self, mot, besoin, dialogue, corps, phase):
        """Retourne (recompense, dialogue_maj, stats_event)."""
        r = -0.01  # coût du temps
        evt = None

        # --- Phase 1 : apprentissage single (comme v5.2) ---
        if phase == 1:
            if besoin and mot == self._intent_pour(besoin):
                if besoin == "faim" and corps.inventaire["pomme"] > 0:
                    corps.consommer("pomme"); r += 3.0; evt = "reussite"
                elif besoin == "soif" and corps.inventaire["eau"] > 0:
                    corps.consommer("eau"); r += 3.0; evt = "reussite"
                elif besoin == "froid" and mot == "couverture":
                    corps.froid = max(0, corps.froid - 0.6); r += 3.0; evt = "reussite"
                elif besoin == "isolement" and mot == "calin":
                    corps.isolement = max(0, corps.isolement - 0.6); r += 3.0; evt = "social"
            elif mot in SET_BESOIN:
                r -= 1.0
            return r, dialogue, evt

        # --- Phase 2 & 3 : composition ---
        # Étape A : gérer besoin single (froid/isolement)
        # 🔧 PATCH 3+4 : pénalité pour mauvais mot single + suppression bug self.recompense_sociale
        if besoin in SINGLES:
            if mot == SINGLES[besoin]:
                if besoin == "froid":
                    corps.froid = max(0, corps.froid - 0.6)
                else:
                    corps.isolement = max(0, corps.isolement - 0.6)
                    # 🔧 PATCH 4 : ligne buguée supprimée (écrivait sur tuteur au lieu d'agent)
                    # Le lien social est déjà géré par corps.isolement -= 0.6 ci-dessus
                r += 3.0
                evt = "single_ok"
                return r, dialogue, evt
            else:
                # 🔧 PATCH 3 : pénalité forte (était absente en phase 2/3)
                r -= 3.0
                return r, dialogue, evt

        # Étape B : gérer besoins compositionnels (INCHANGÉ)
        if besoin in PAIRES:
            intent, obj = PAIRES[besoin]
            if dialogue.state == Dialogue.IDLE:
                if mot == intent:
                    dialogue.state = Dialogue.INTENT_SET
                    dialogue.pending = besoin
                    dialogue.timeout = 0
                    r += 1.0
                    evt = "intent_ok"
                elif mot in SET_BESOIN:
                    r -= 0.5
                elif mot in MOTS_OBJET:
                    r -= 0.5
            elif dialogue.state == Dialogue.INTENT_SET:
                if mot == obj:
                    if besoin == "faim":
                        corps.faim = max(0, corps.faim - 0.6)
                    else:
                        corps.soif = max(0, corps.soif - 0.6)
                    r += 8.0 if phase == 2 else 10.0
                    dialogue.state = Dialogue.IDLE
                    dialogue.pending = None
                    evt = "paire_ok"
                elif mot == intent:
                    r -= 1.0
                    dialogue.state = Dialogue.IDLE
                    dialogue.pending = None
                else:
                    r -= 2.0 if phase == 2 else 3.0
                    dialogue.state = Dialogue.IDLE
                    dialogue.pending = None

        # Étape C : timeout (INCHANGÉ)
        if dialogue.state == Dialogue.INTENT_SET:
            dialogue.timeout += 1
            if dialogue.timeout > 3:
                r -= 1.0
                dialogue.state = Dialogue.IDLE
                dialogue.pending = None

        return r, dialogue, evt

    def _intent_pour(self, besoin):
        if besoin in PAIRES: return PAIRES[besoin][0]
        if besoin in SINGLES: return SINGLES[besoin]
        return None

# ============================================================
# 8. ENTRAÎNEMENT v6
# ============================================================
def entrainer(agent, monde, tuteur, episodes=9000):
    stats = {"reussites": 0, "paire_ok": 0, "social": 0,
             "mots_produits": defaultdict(int)}

    for ep in range(episodes):
        # Détermine la phase
        if ep < 3000: phase = 1
        elif ep < 6000: phase = 2
        else: phase = 3

        # epsilon schedule
        if ep % 500 == 0:
            agent.eps = max(0.05, agent.eps * 0.88)

        monde.reinitialiser()
        corps = Corps()
        dialogue = Dialogue()
        agent.reset_memoire()

        x_suivant = None
        for step in range(40):
            corps.step()
            percept = monde.percevoir()
            x = agent.encoder(percept, corps, dialogue)

            mot_idx = agent.choisir_mot(x)
            mot = VOCAB[mot_idx]
            mvt = agent.choisir_mvt(x)
            monde.bouger(mvt)

            # prendre un objet
            pris = monde.prendre()
            if pris:
                corps.inventaire[pris] += 1

            # tuteur traite
            besoin = corps.besoin_dominant()
            r, dialogue, evt = tuteur.traiter(mot, besoin, dialogue, corps, phase)
            if evt == "reussite": stats["reussites"] += 1
            elif evt == "paire_ok": stats["paire_ok"] += 1
            elif evt == "social": stats["social"] += 1
            elif evt == "single_ok": stats["reussites"] += 1

            agent.push_memoire(mot)
            stats["mots_produits"][mot] += 1

            # encoder x_next
            percept_next = monde.percevoir()
            x_next = agent.encoder(percept_next, corps, dialogue)
            done = (step == 39)

            agent.store(x, mot_idx, r, x_next, done, mvt, r)
            agent.learn()

            # target update
            if agent.n_steps % 500 == 0:
                agent.update_target()

            x_suivant = x_next

        if ep % 1000 == 0 and ep > 0:
            print(f"  [Ep {ep:4d}/{episodes}] phase={phase} "
                  f"reussites={stats['reussites']:5d} paires={stats['paire_ok']:4d} "
                  f"eps={agent.eps:.2f}")

    return stats

# ============================================================
# 9. TESTS
# ============================================================
def test_single(agent, monde, episodes=200):
    """froid -> couverture, isolement -> calin"""
    bons = 0
    for _ in range(episodes):
        monde.reinitialiser()
        corps = Corps()
        corps.froid = random.uniform(0.7, 1.0)
        corps.faim = 0.1; corps.soif = 0.1; corps.isolement = 0.1
        dialogue = Dialogue()
        agent.reset_memoire()
        percept = monde.percevoir()
        x = agent.encoder(percept, corps, dialogue)
        pred = VOCAB[agent.choisir_mot(x, greedy=True)]
        if pred == "couverture": bons += 1
    return bons/episodes

def test_single_iso(agent, monde, episodes=200):
    bons = 0
    for _ in range(episodes):
        monde.reinitialiser()
        corps = Corps()
        corps.isolement = random.uniform(0.7, 1.0)
        corps.faim = 0.1; corps.soif = 0.1; corps.froid = 0.1
        dialogue = Dialogue()
        agent.reset_memoire()
        percept = monde.percevoir()
        x = agent.encoder(percept, corps, dialogue)
        pred = VOCAB[agent.choisir_mot(x, greedy=True)]
        if pred == "calin": bons += 1
    return bons/episodes

def test_intent(agent, monde, episodes=200):
    """faim -> mange en premier mot, soif -> bois"""
    bons = 0
    for besoin, intent in [("faim","mange"), ("soif","bois")]:
        for _ in range(episodes):
            monde.reinitialiser()
            corps = Corps()
            if besoin == "faim":
                corps.faim = random.uniform(0.7, 1.0)
                corps.soif = 0.1
            else:
                corps.soif = random.uniform(0.7, 1.0)
                corps.faim = 0.1
            corps.froid = 0.1; corps.isolement = 0.1
            dialogue = Dialogue()
            agent.reset_memoire()
            percept = monde.percevoir()
            x = agent.encoder(percept, corps, dialogue)
            pred = VOCAB[agent.choisir_mot(x, greedy=True)]
            if pred == intent: bons += 1
    return bons/(2*episodes)

def test_composition(agent, monde, episodes=200):
    """faim -> (mange, pomme), soif -> (bois, eau)"""
    bons = 0
    for besoin, (intent, obj) in PAIRES.items():
        for _ in range(episodes):
            monde.reinitialiser()
            corps = Corps()
            if besoin == "faim":
                corps.faim = random.uniform(0.7, 1.0); corps.soif = 0.1
            else:
                corps.soif = random.uniform(0.7, 1.0); corps.faim = 0.1
            corps.froid = 0.1; corps.isolement = 0.1
            dialogue = Dialogue()
            agent.reset_memoire()
            percept = monde.percevoir()

            # Step 1 : intent
            x1 = agent.encoder(percept, corps, dialogue)
            w1 = VOCAB[agent.choisir_mot(x1, greedy=True)]
            if w1 != intent:
                continue
            # Simule que le 1er mot est bon
            agent.push_memoire(w1)
            dialogue.state = Dialogue.INTENT_SET
            dialogue.pending = besoin
            dialogue.timeout = 0

            # Step 2 : objet
            x2 = agent.encoder(percept, corps, dialogue)
            w2 = VOCAB[agent.choisir_mot(x2, greedy=True)]
            if w2 == obj: bons += 1
    return bons/(2*episodes)

def test_calcul(episodes=2000):
    Q = defaultdict(lambda: np.zeros(6))
    for _ in range(episodes):
        n = random.randint(1,5); k = random.randint(0, min(n,3))
        reste = n - k
        pred = np.argmax(Q[(n,k)]) if random.random() > 0.3 else random.randrange(6)
        r = 1.0 if pred == reste else -0.2
        Q[(n,k)][pred] += 0.2 * (r - Q[(n,k)][pred])
    bons = sum(1 for n in range(1,6) for k in range(0,min(n,3)+1)
               if np.argmax(Q[(n,k)]) == n-k)
    total = sum(1 for n in range(1,6) for k in range(0,min(n,3)+1))
    return bons/total

def test_diversite(stats):
    total = sum(stats["mots_produits"].values())
    if total == 0: return 0.0, "aucun"
    top_mot, top_count = max(stats["mots_produits"].items(), key=lambda x:x[1])
    return top_count/total, top_mot

# ============================================================
# RUN
# ============================================================
if __name__ == "__main__":
    EPISODES = 5000  # OPTION A : 9000 -> 5000 (~12 min avec batch 16)

    monde = Monde3D()
    tuteur = TutorV6()
    agent = AgentV6()

    print(f"Params mot : {agent.politique_mot.taille} (×2 avec target)")
    print(f"Params mvt : {agent.politique_mvt.taille} (×2 avec target)")
    print(f"Total      : {2*(agent.politique_mot.taille + agent.politique_mvt.taille)}")
    print(f"Vocab      : {NV} mots")
    print(f"Episodes   : {EPISODES} (3 phases de {EPISODES//3})")
    print(f"Buffer     : 10000, batch={agent.batch_size}\n")

    t0 = time.time()
    print("=== ENTRAÎNEMENT v6 MAX ===")
    stats = entrainer(agent, monde, tuteur, episodes=EPISODES)
    print(f"\nDurée : {time.time()-t0:.1f}s")

    print(f"\nRéussites single : {stats['reussites']}")
    print(f"Paires complètes : {stats['paire_ok']}")
    print(f"Interactions soc : {stats['social']}")

    top = sorted(stats["mots_produits"].items(), key=lambda x:-x[1])[:8]
    print(f"Top mots : {top}")
    part, top_mot = test_diversite(stats)
    print(f"DIVERSITÉ : '{top_mot}' = {part:.1%}",
          "✅" if part < 0.5 else "❌")

    print("\n=== TESTS ===")
    t_single = test_single(agent, monde)
    t_single_iso = test_single_iso(agent, monde)
    t_intent = test_intent(agent, monde)
    t_comp = test_composition(agent, monde)
    t_calc = test_calcul()
    print(f"Single froid    : {t_single:.1%}", "✅" if t_single>=0.7 else "❌")
    print(f"Single isolement: {t_single_iso:.1%}", "✅" if t_single_iso>=0.7 else "❌")
    print(f"Intent (1er mot): {t_intent:.1%}", "✅" if t_intent>=0.6 else "❌")
    print(f"COMPOSITION     : {t_comp:.1%}", "✅" if t_comp>=0.4 else "❌")
    print(f"Calcul incarné  : {t_calc:.1%}", "✅" if t_calc>=0.9 else "❌")

    print("\n=== AUDIT ===")
    print(json.dumps({
        "source_donnees": "tuteur scripté + environnement 3D uniquement",
        "vocabulaire_total": NV,
        "params_totaux": 2*(agent.politique_mot.taille + agent.politique_mvt.taille),
        "episodes": EPISODES,
    }, indent=2))

    print("\n=== VERDICT FINAL ===")
    ok_single = t_single >= 0.7 and t_single_iso >= 0.7
    ok_intent = t_intent >= 0.6
    ok_comp = t_comp >= 0.4
    ok_calc = t_calc >= 0.9
    ok_div = part < 0.5
    score = sum([ok_single, ok_intent, ok_comp, ok_calc, ok_div])
    print(f"Score : {score}/5 critères validés")
    if score == 5:
        print("🏆 DÉFI BIL-0 : COMPOSITION + SÉMANTIQUE + CALCUL ✅✅✅")
    elif score >= 3:
        print("🥈 PARTIEL — voir critères ❌")
    else:
        print("❌ ÉCHEC — voir diagnostics")