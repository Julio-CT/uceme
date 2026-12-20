type BlogPostResponse = {
  idBlog: string;
  titulo: string;
  foto: string;
  texto: string;
  fecha: string;
  slug?: string;
  seoTitle: string;
  metaDescription?: string;
  featuredImage?: string;
  generadoPorIA?: boolean | null;
};

export default BlogPostResponse;
