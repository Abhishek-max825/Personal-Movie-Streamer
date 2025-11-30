import { useState, useEffect } from 'react';
import Head from 'next/head';
import { Search } from 'lucide-react';
import { searchContent } from '@/services/apiClient';
import { MovieCard } from '@/components/media/MovieCard';
import type { Post } from '@/types/api';

export default function Home() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    try {
      const data = await searchContent(query);
      setResults(data);
    } catch (err) {
      setError('Failed to fetch results. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Optional: Load initial content?
  // useEffect(() => { ... }, []);

  return (
    <>
      <Head>
        <title>StreamHub - Search Movies & Series</title>
      </Head>

      <div className="flex flex-col items-center justify-center py-12">
        <h1 className="mb-8 text-4xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
          Find Your Next Watch
        </h1>

        <form onSubmit={handleSearch} className="relative w-full max-w-2xl mb-12">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for movies, series, anime..."
                className="block w-full rounded-full border border-slate-700 bg-slate-900 py-4 pl-14 pr-4 text-lg text-white placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <Search className="absolute left-5 top-1/2 h-6 w-6 -translate-y-1/2 text-slate-400" />
              <button
                type="submit"
                disabled={loading}
                className="absolute right-2 top-2 bottom-2 rounded-full bg-blue-600 px-6 font-medium text-white hover:bg-blue-500 disabled:opacity-50"
              >
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </div>
        </form>

        {error && (
          <div className="mb-8 rounded-lg bg-red-500/10 px-4 py-3 text-red-400">
            {error}
          </div>
        )}

        {results.length > 0 ? (
          <div className="grid w-full grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {results.map((post, idx) => (
              <MovieCard key={`${post.link}-${idx}`} post={post} />
            ))}
          </div>
        ) : (
          !loading && query && (
            <div className="text-center text-slate-500">
              No results found for "{query}"
            </div>
          )
        )}
      </div>
    </>
  );
}
