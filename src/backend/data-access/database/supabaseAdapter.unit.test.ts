import { SupabaseAdapter } from './supabaseAdapter';

describe('SupabaseAdapter.getSummaryMatters', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('lists summaries newest first, with ties ordered by ID and undated entries last', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.test');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'test-key');
    const rows = [
      { id: 2, lastModified: '2025-03-04' },
      { id: 4, lastModified: '2025-03-04' },
      { id: 1, lastModified: '2024-12-31' },
      { id: 3, lastModified: null },
    ];
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json(rows));
    vi.stubGlobal('fetch', fetchMock);

    const summaries = await new SupabaseAdapter().getSummaryMatters();

    const url = new URL(String(fetchMock.mock.calls[0][0]));
    expect(url.pathname).toBe('/rest/v1/Summary');
    expect(url.searchParams.get('order')).toBe(
      'lastModified.desc.nullslast,id.asc',
    );
    expect(summaries.map((summary) => summary.id)).toEqual([2, 4, 1, 3]);
  });
});
