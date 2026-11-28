import { useEffect, useState } from 'react';

export interface GitHubRepoStats {
  status: 'loading' | 'loaded' | 'error';
  stars: number | null;
  forks: number | null;
  latestRelease: string | null;
  repoUrl: string;
  fullName: string;
}

const PRIMARY_REPO = 'dip-bash/tstrip';
const FALLBACK_REPO = 'dip-bash/ananta';

export function useGitHubStats(): GitHubRepoStats {
  const [stats, setStats] = useState<GitHubRepoStats>({
    status: 'loading',
    stars: null,
    forks: null,
    latestRelease: null,
    repoUrl: `https://github.com/${PRIMARY_REPO}`,
    fullName: PRIMARY_REPO,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadStats() {
      try {
        let activeSlug = PRIMARY_REPO;
        let repoRes = await fetch(`https://api.github.com/repos/${activeSlug}`, {
          signal: controller.signal,
          headers: {
            Accept: 'application/vnd.github+json',
          },
        });

        if (repoRes.status === 404) {
          activeSlug = FALLBACK_REPO;
          repoRes = await fetch(`https://api.github.com/repos/${activeSlug}`, {
            signal: controller.signal,
            headers: {
              Accept: 'application/vnd.github+json',
            },
          });
        }

        if (!repoRes.ok) {
          throw new Error(`GitHub API responded with ${repoRes.status}`);
        }

        const repoData = await repoRes.json();
        let releaseTag: string | null = null;

        try {
          const releaseRes = await fetch(
            `https://api.github.com/repos/${activeSlug}/releases/latest`,
            {
              signal: controller.signal,
              headers: {
                Accept: 'application/vnd.github+json',
              },
            }
          );
          if (releaseRes.ok) {
            const releaseData = await releaseRes.json();
            if (typeof releaseData?.tag_name === 'string') {
              releaseTag = releaseData.tag_name;
            }
          }
        } catch {
          // Optional release tag fetch failure should not fail repo stats
        }

        if (!controller.signal.aborted) {
          setStats({
            status: 'loaded',
            stars: typeof repoData.stargazers_count === 'number' ? repoData.stargazers_count : null,
            forks: typeof repoData.forks_count === 'number' ? repoData.forks_count : null,
            latestRelease: releaseTag,
            repoUrl:
              typeof repoData.html_url === 'string'
                ? repoData.html_url
                : `https://github.com/${PRIMARY_REPO}`,
            fullName:
              typeof repoData.full_name === 'string' ? repoData.full_name : PRIMARY_REPO,
          });
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        setStats((prev) => ({
          ...prev,
          status: 'error',
        }));
      }
    }

    loadStats();

    return () => controller.abort();
  }, []);

  return stats;
}
