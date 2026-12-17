
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import ImageUploadInput from './ImageUploadInput';

interface BlogPostEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export const BlogPostEditor: React.FC<BlogPostEditorProps> = ({ value, onChange }) => {
  const [isUploading, setIsUploading] = useState(false);
  const editor = useEditor({
    extensions: [StarterKit, Link, Image],
    content: value,
    onUpdate: ({ editor }) => onChange(JSON.stringify(editor.getJSON())),
  });

  const handleImageUpload = async (url: string) => {
    if (!url || !editor) return;

    editor.chain().focus().setImage({
      src: url,
      alt: 'article image',
      title: 'Article image'
    }).run();
  };

  return (
    <div className="space-y-4">
      <EditorContent
        editor={editor}
        className="w-full min-h-[200px] p-4 border border-gray-300 rounded-lg bg-white text-gray-900"
        placeholder="Écrivez votre article ici..."
      />

      <div className="mt-4">
        <h4 className="text-sm font-medium mb-2">Image (optionnel)</h4>
        <ImageUploadInput
          value=""
          onChange={(url) => {
            if (url) {
              setIsUploading(true);
              handleImageUpload(url).finally(() => setIsUploading(false));
            }
          }}
          bucketName="blog-post-images"
        />
        {isUploading && <p className="text-sm text-blue-600 mt-1">Téléversement en cours...</p>}
      </div>
    </div>
  );
};
