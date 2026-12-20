using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Uceme.Model.Data;
using Uceme.Model.DataContracts;
using Uceme.Model.Settings;

namespace Uceme.Library.Services;

public class BlogAiService : IBlogAiService
{
    private const int ArticleCount = 5;
    private const string DefaultAiBlogImage = "Blog4131.webp";

    private readonly ILogger<BlogAiService> logger;
    private readonly ApplicationDbContext context;
    private readonly IBlogService blogService;
    private readonly IVercelAiClient vercelAiClient;
    private readonly IFrontiersArticleSource frontiersArticleSource;
    private readonly VercelAiSettings vercelAiSettings;

    public BlogAiService(
        ILogger<BlogAiService> logger,
        IApplicationDbContext context,
        IBlogService blogService,
        IVercelAiClient vercelAiClient,
        IFrontiersArticleSource frontiersArticleSource,
        IOptions<VercelAiSettings>? vercelAiOptions = null)
    {
        this.logger = logger ?? throw new ArgumentNullException(nameof(logger));
        this.context = (ApplicationDbContext)context ?? throw new ArgumentNullException(nameof(context));
        this.blogService = blogService ?? throw new ArgumentNullException(nameof(blogService));
        this.vercelAiClient = vercelAiClient ?? throw new ArgumentNullException(nameof(vercelAiClient));
        this.frontiersArticleSource = frontiersArticleSource ?? throw new ArgumentNullException(nameof(frontiersArticleSource));
        this.vercelAiSettings = vercelAiOptions?.Value ?? new VercelAiSettings();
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

        IReadOnlyList<FrontiersArticle> articles = await this.frontiersArticleSource
            .GetRecentArticlesAsync(ArticleCount, cancellationToken)
            .ConfigureAwait(false);

        if (articles.Count == 0)
        {
            this.logger.LogWarning(
                "Monthly AI blog post skipped for {Year}-{Month}; no recent Frontiers articles were retrieved.",
                currentDate.Year,
                currentDate.Month);
            return;
        }

        string prompt = BuildMonthlyBlogPrompt(articles);
        this.logger.LogInformation("Generating monthly AI blog post for {Year}-{Month}.", currentDate.Year, currentDate.Month);

        string blogText = await this.vercelAiClient.GenerateTextAsync(prompt, cancellationToken).ConfigureAwait(false);

        if (string.IsNullOrWhiteSpace(blogText))
        {
            this.logger.LogWarning("Vercel AI returned an empty response while creating monthly blog post.");
            return;
        }

        string slug = $"top-5-articulos-endocrinologia-nutricion-{currentDate:yyyy-MM}";
        string imageFile = string.IsNullOrWhiteSpace(this.vercelAiSettings.DefaultImage)
            ? DefaultAiBlogImage
            : this.vercelAiSettings.DefaultImage.Trim();

        var newPost = new PostRequest
        {
            Titulo = "Top 5 artículos más populares en Endocrinología y Nutrición",
            Fecha = currentDate.ToString(CultureInfo.InvariantCulture),
            Foto = imageFile,
            Texto = blogText,
            Slug = slug,
            SeoTitle = "Top 5 artículos más populares en Endocrinología y Nutrición",
            MetaDescription = "Resumen de los 5 artículos más populares de Frontiersin.org en Endocrinología y Nutrición este mes.",
            GeneradoPorIA = true,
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

    private static string BuildMonthlyBlogPrompt(IReadOnlyList<FrontiersArticle> articles)
    {
        var builder = new StringBuilder();
        builder.AppendLine("Usa exclusivamente los siguientes artículos reales publicados recientemente en Frontiers in Endocrinology y Frontiers in Nutrition.");
        builder.AppendLine("No inventes artículos, autores ni enlaces.");
        builder.AppendLine("Escribe un artículo de blog en español con:");
        builder.AppendLine("- una introducción breve,");
        builder.AppendLine("- una lista numerada de los artículos proporcionados,");
        builder.AppendLine("- para cada artículo incluye su título, una descripción corta basada en el resumen y el enlace exacto,");
        builder.AppendLine("- un cierre breve.");
        builder.AppendLine("Usa un formato simple en HTML con párrafos y enlaces, y responde solo con el contenido del artículo.");
        builder.AppendLine();
        builder.AppendLine("Artículos de referencia:");

        for (int index = 0; index < articles.Count; index++)
        {
            FrontiersArticle article = articles[index];
            builder.AppendLine(CultureInfo.InvariantCulture, $"{index + 1}. Título: {article.Title}");
            builder.AppendLine(CultureInfo.InvariantCulture, $"   Revista: {article.JournalName}");
            builder.AppendLine(CultureInfo.InvariantCulture, $"   Enlace: {article.Link}");
            builder.AppendLine(CultureInfo.InvariantCulture, $"   Resumen: {article.Summary}");
        }

        return builder.ToString();
    }
}
