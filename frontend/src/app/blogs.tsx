import { Link, createRoute, useParams } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { rootRoute } from '@/app/__root';
import { EmptyState, GlobalBreadcrumbs, GlobalButton, Skeleton } from '@/components/ui';
import {
  fetchBlogBySlugApi,
  fetchBlogsApi,
  type BlogPostItem,
} from '@/services/cms.service';

function BlogsListPage() {
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetchBlogsApi()
      .then(setPosts)
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="section">
      <div className="container">
        <GlobalBreadcrumbs
          items={[{ label: 'Home', href: '/' }, { label: 'Lighting Guides' }]}
        />

        <div
          className="section-header section-header--center"
          style={{ marginTop: '1.25rem' }}
        >
          <span className="section-tag">Saturn Light Journal</span>
          <h1 className="section-title">
            Lighting <strong>Guides &amp; Insights</strong>
          </h1>
        </div>

        {loading ? (
          <div className="sl-blog-grid">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} height="320px" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <EmptyState message="No articles published yet." />
        ) : (
          <div className="sl-blog-grid">
            {posts.map((post) => (
              <Link
                key={post.id}
                to="/blogs/$slug"
                params={{ slug: post.slug }}
                className="sl-blog-card"
              >
                <div className="sl-blog-card__media">
                  <img src={post.coverImage} alt={post.title} loading="lazy" />
                </div>
                <div className="sl-blog-card__body">
                  <span className="sl-blog-card__meta">{post.category}</span>
                  <h2 className="sl-blog-card__title">{post.title}</h2>
                  <p className="sl-blog-card__excerpt">{post.excerpt}</p>
                  <span className="prestige-link" style={{ width: 'fit-content', marginTop: '0.4rem' }}>
                    Read Article <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function BlogDetailPage() {
  const { slug } = useParams({ from: '/blogs/$slug' });
  const [post, setPost] = useState<BlogPostItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    void fetchBlogBySlugApi(slug)
      .then(setPost)
      .catch(() => setPost(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 820 }}>
          <Skeleton height="360px" />
        </div>
      </section>
    );
  }

  if (!post) {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 820 }}>
          <EmptyState message="Article not found." />
          <div style={{ marginTop: '1rem', textAlign: 'center' }}>
            <Link to="/blogs">
              <GlobalButton variant="outline">
                <ArrowLeft size={15} /> Back to Guides
              </GlobalButton>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 820 }}>
        <GlobalBreadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Guides', href: '/blogs' },
            { label: post.title },
          ]}
        />

        <div style={{ marginTop: '1.5rem' }}>
          <span className="sl-blog-card__meta">{post.category}</span>
          <h1
            style={{
              fontSize: 'clamp(1.6rem, 3vw, 2.35rem)',
              marginTop: '0.4rem',
              lineHeight: 1.22,
            }}
          >
            {post.title}
          </h1>
          <p
            style={{
              fontSize: '0.82rem',
              color: 'var(--text-muted)',
              margin: '0.5rem 0 1.5rem',
            }}
          >
            By {post.author}
          </p>

          <img
            src={post.coverImage}
            alt={post.title}
            style={{
              width: '100%',
              maxHeight: 420,
              objectFit: 'cover',
              marginBottom: '2rem',
              border: '1px solid var(--border-color)',
            }}
          />

          <div
            className="om-legal-prose"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          <div style={{ marginTop: '2.5rem' }}>
            <Link to="/blogs">
              <GlobalButton variant="outline" leftIcon={<ArrowLeft size={15} />}>
                Back to All Guides
              </GlobalButton>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export const blogsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/blogs',
  component: BlogsListPage,
});

export const blogDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/blogs/$slug',
  component: BlogDetailPage,
});
