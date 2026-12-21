import * as React from 'react';
import { Link } from 'react-router-dom';
import SettingsContext from '../../SettingsContext';
import BlogPostResponse from '../../library/BlogPostResponse';

export default function BlogPage(): React.ReactElement {
  const settings = React.useContext(SettingsContext);
  const [posts, setPosts] = React.useState<BlogPostResponse[]>([]);
  const [page, setPage] = React.useState(1);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (settings.baseHref === 'cargando...') return;
    setLoading(true);
    fetch(`${settings.baseHref}api/blog/getbloglist?page=${page}`)
      .then((response) => (response.ok ? response.json() : []))
      .then((data: BlogPostResponse[]) =>
        setPosts(Array.isArray(data) ? data : [])
      )
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, [page, settings.baseHref]);

  const imageFor = (post: BlogPostResponse): string => {
    const filename = post.foto?.slice(post.foto.lastIndexOf('/') + 1);
    return filename
      ? `${process.env.PUBLIC_URL}/uploads/${filename}`
      : '/uploads/img18.webp';
  };
  const dateFor = (post: BlogPostResponse): string =>
    new Intl.DateTimeFormat('es-ES', {
      year: 'numeric',
      month: 'long',
      day: '2-digit',
    }).format(new Date(post.fecha));

  const featured = posts[0];
  const recent = posts.slice(featured ? 1 : 0);

  return (
    <>
      <section className="max-w-6xl mx-auto px-page-margin pt-section pb-gutter-xl">
        <div className="max-w-2xl flex flex-col gap-gutter-md">
          <span className="font-label text-label-sm text-light-secondary uppercase">
            Divulgación Médica · UCEME
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg">
            Blog de Endocrinología y Cirugía
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            Artículos claros y rigurosos elaborados por nuestros especialistas
            sobre salud tiroidea, diabetes, nutrición y bienestar hormonal.
          </p>
        </div>
      </section>
      {loading && (
        <div className="max-w-6xl mx-auto px-page-margin pb-gutter-xl font-body text-body-lg">
          Cargando artículos...
        </div>
      )}
      {!loading && featured && (
        <section className="max-w-6xl mx-auto px-page-margin pb-gutter-xl">
          <h2 className="font-headline text-headline-md mb-gutter-lg">
            Artículo destacado
          </h2>
          <Link
            to={`/blog/${featured.slug}`}
            className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center hover:border-light-primary"
          >
            <div className="lg:col-span-6 rounded-lg overflow-hidden">
              <img
                src={imageFor(featured)}
                alt={featured.titulo}
                className="w-full aspect-video object-cover"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col gap-gutter-md">
              <span className="font-label text-label-sm text-light-primary uppercase">
                {dateFor(featured)}
              </span>
              <h3 className="font-headline text-headline-md text-light-secondary">
                {featured.titulo}
              </h3>
              <p className="font-body text-body-lg text-light-on-surface-variant">
                {featured.metaDescription ?? ''}
              </p>
              <span className="flex items-center gap-1 text-light-primary font-label text-label-lg">
                Leer artículo completo
                <span className="material-symbols-outlined text-title-md">
                  arrow_forward
                </span>
              </span>
            </div>
          </Link>
        </section>
      )}
      <section className="max-w-6xl mx-auto px-page-margin pb-section">
        <h2 className="font-headline text-headline-md mb-gutter-lg">
          Publicaciones recientes
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
          {recent.map((post) => (
            <Link
              key={post.idBlog}
              to={`/blog/${post.slug}`}
              className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md hover:border-light-primary"
            >
              <div className="rounded-md overflow-hidden">
                <img
                  src={imageFor(post)}
                  alt={post.titulo}
                  className="w-full aspect-video object-cover"
                />
              </div>
              <span className="font-label text-label-sm text-light-primary uppercase">
                {dateFor(post)}
              </span>
              <h3 className="font-headline text-title-lg text-light-secondary">
                {post.titulo}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {post.metaDescription ?? ''}
              </p>
            </Link>
          ))}
        </div>
        <nav
          aria-label="Paginación del blog"
          className="mt-gutter-xl flex items-center justify-center gap-gutter-sm"
        >
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            className="uceme-button-secondary px-4 py-2"
          >
            <span className="material-symbols-outlined text-title-md">
              chevron_left
            </span>
            Anterior
          </button>
          <span className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg flex items-center justify-center">
            {page}
          </span>
          <button
            type="button"
            disabled={posts.length === 0}
            onClick={() => setPage((current) => current + 1)}
            className="uceme-button-secondary px-4 py-2"
          >
            Siguiente
            <span className="material-symbols-outlined text-title-md">
              chevron_right
            </span>
          </button>
        </nav>
      </section>
    </>
  );
}
