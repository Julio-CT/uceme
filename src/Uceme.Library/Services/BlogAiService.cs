using System;
using System.Globalization;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;
using Uceme.Model.Data;
using Uceme.Model.DataContracts;

namespace Uceme.Library.Services;

public class BlogAiService : IBlogAiService
{
    private readonly ILogger<BlogAiService> logger;
    private readonly ApplicationDbContext context;
    private readonly IBlogService blogService;
    private readonly IVercelAiClient vercelAiClient;

    public BlogAiService(
        ILogger<BlogAiService> logger,
        IApplicationDbContext context,
        IBlogService blogService,
        IVercelAiClient vercelAiClient)
    {
        this.logger = logger ?? throw new ArgumentNullException(nameof(logger));
        this.context = (ApplicationDbContext)context ?? throw new ArgumentNullException(nameof(context));
        this.blogService = blogService ?? throw new ArgumentNullException(nameof(blogService));
        this.vercelAiClient = vercelAiClient ?? throw new ArgumentNullException(nameof(vercelAiClient));
    }

    public async Task EnsureMonthlyBlogEntryAsync(CancellationToken cancellationToken = default)
    {
        DateTime currentDate = DateTime.Now;
        bool hasPostThisMonth = this.context.Blog.Any(blog =>
            blog.fecha.Year == currentDate.Year &&
            blog.fecha.Month == currentDate.Month);

        if (hasPostThisMonth)
        {
            this.logger.LogDebug("Monthly AI blog post check skipped; post already exists for {Year}-{Month}.", currentDate.Year, currentDate.Month);
            return;
        }

        string prompt = BuildMonthlyBlogPrompt();
        this.logger.LogInformation("Generating monthly AI blog post for {Year}-{Month}.", currentDate.Year, currentDate.Month);

        string blogText = await this.vercelAiClient.GenerateTextAsync(prompt, cancellationToken).ConfigureAwait(false);

        if (string.IsNullOrWhiteSpace(blogText))
        {
            this.logger.LogWarning("Vercel AI returned an empty response while creating monthly blog post.");
            return;
        }

        string slug = $"top-5-articulos-endocrinologia-nutricion-{currentDate:yyyy-MM}";
        var newPost = new PostRequest
        {
            Titulo = "Top 5 artículos más populares en Endocrinología y Nutrición",
            Fecha = currentDate.ToString(CultureInfo.InvariantCulture),
            Foto = this.blogService.GetNextPostImage(),
            Texto = blogText,
            Slug = slug,
            SeoTitle = "Top 5 artículos más populares en Endocrinología y Nutrición",
            MetaDescription = "Resumen de los 5 artículos más populares de Frontiersin.org en Endocrinología y Nutrición este mes.",
        };

        bool created = this.blogService.AddPost(newPost);
        if (created)
        {
            this.logger.LogInformation("Monthly AI blog post created with slug {Slug}.", newPost.Slug);
        }
        else
        {
            this.logger.LogWarning("Monthly AI blog post was not created for {Year}-{Month}.", currentDate.Year, currentDate.Month);
        }
    }

    private static string BuildMonthlyBlogPrompt()
    {
        return @"Revisa en Frontiersin.org los 5 artículos más populares del último mes en Endocrinología y Nutrición.
Escribe un artículo de blog en español con:
- un título atractivo,
- una introducción breve,
- una lista numerada de los 5 artículos,
- para cada artículo incluye su título, una descripción corta y un enlace,
- un cierre breve.
Usa un formato simple en HTML con párrafos y enlaces, y responde solo con el contenido del artículo.";
    }
}
