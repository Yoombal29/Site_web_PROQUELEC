import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi } from 'vitest';
import { AdminSidebar } from '@/components/AdminSidebar';

describe('AdminSidebar Blog & Actualités', () => {
  it('is visible and opens the blog tab for admin without admin.settings', async () => {
    (localStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue('test-token');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ permissions: [] }), { status: 200 })),
    );

    const queryClient = new QueryClient();
    const onTabChange = vi.fn();

    render(
      <QueryClientProvider client={queryClient}>
        <AdminSidebar activeTab="overview" onTabChange={onTabChange} role="admin" />
      </QueryClientProvider>,
    );

    const button = await screen.findByRole('button', { name: /Blog & Actualités/ });
    fireEvent.click(button);

    expect(onTabChange).toHaveBeenCalledWith('blog');
  });
});
