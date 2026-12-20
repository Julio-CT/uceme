using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Moq;
using Shouldly;
using Uceme.Library.Services;
using Uceme.Model.Data;
using Uceme.Model.Models;
using Uceme.Model.Settings;

namespace Uceme.Library.Tests.Services;

[TestClass]
public class BlogAiServiceTests
{
    private ApplicationDbContext context = null!;
    private Mock<ILogger<BlogAiService>> logger = null!;
    private Mock<ILogger<BlogService>> blogLogger = null!;
    private Mock<IVercelAiClient> vercelAiClient = null!;
    private Mock<IFrontiersArticleSource> frontiersArticleSource = null!;
    private BlogService blogService = null!;
    private BlogAiService testClass = null!;

    [TestInitialize]
    public void SetUp()
    {
        DbContextOptions<ApplicationDbContext> options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: RandomString(10))
            .Options;

        this.context = new ApplicationDbContext(options, new OperationalStoreOptionsMigrations());
        this.logger = new Mock<ILogger<BlogAiService>>();
        this.blogLogger = new Mock<ILogger<BlogService>>();
        this.vercelAiClient = new Mock<IVercelAiClient>();
        this.frontiersArticleSource = new Mock<IFrontiersArticleSource>();
        this.blogService = new BlogService(this.blogLogger.Object, this.context);
        this.testClass = new BlogAiService(
            this.logger.Object,
            this.context,
            this.blogService,
            this.vercelAiClient.Object,
            this.frontiersArticleSource.Object);
    }

    [TestMethod]
    public async Task EnsureMonthlyBlogEntryAsync_DoesNotCreatePost_WhenCurrentMonthPostExists()
    {
        this.context.Blog.Add(new Blog
        {
            idBlog = 1,
            titulo = "Existing",
            fecha = DateTime.Now,
            foto = "1",
            texto = "Existing",
            slug = "existing-post",
            seoTitle = "Existing",
            metaDescription = "Existing",
            idUsuario = 1,
        });
        this.context.SaveChanges();

        await this.testClass.EnsureMonthlyBlogEntryAsync().ConfigureAwait(false);

        this.frontiersArticleSource.Verify(
            source => source.GetRecentArticlesAsync(It.IsAny<int>(), It.IsAny<CancellationToken>()),
            Times.Never);
        this.vercelAiClient.Verify(client => client.GenerateTextAsync(It.IsAny<string>(), It.IsAny<CancellationToken>()), Times.Never);
        this.context.Blog.Count().ShouldBe(1);
    }

    [TestMethod]
    public async Task EnsureMonthlyBlogEntryAsync_CreatesPost_WhenNoCurrentMonthPostExists()
    {
        this.context.Blog.Add(new Blog
        {
            idBlog = 1,
            titulo = "Old",
            fecha = DateTime.Now.AddMonths(-1),
            foto = "1",
            texto = "Old",
            slug = "old-post",
            seoTitle = "Old",
            metaDescription = "Old",
            idUsuario = 1,
        });
        this.context.SaveChanges();

        this.frontiersArticleSource
            .Setup(source => source.GetRecentArticlesAsync(5, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new[]
            {
                new FrontiersArticle(
                    "Article one",
                    "https://www.frontiersin.org/articles/10.3389/fendo.2026.0000001",
                    "Summary one",
                    DateTime.UtcNow.AddDays(-2),
                    "Frontiers in Endocrinology"),
            });

        this.vercelAiClient
            .Setup(client => client.GenerateTextAsync(It.IsAny<string>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync("<p>Resultados de los 5 artículos más populares...</p>");

        await this.testClass.EnsureMonthlyBlogEntryAsync().ConfigureAwait(false);

        this.frontiersArticleSource.Verify(source => source.GetRecentArticlesAsync(5, It.IsAny<CancellationToken>()), Times.Once);
        this.vercelAiClient.Verify(
            client => client.GenerateTextAsync(
                It.Is<string>(prompt =>
                    prompt.Contains("Article one", StringComparison.Ordinal) &&
                    prompt.Contains("https://www.frontiersin.org/articles/10.3389/fendo.2026.0000001", StringComparison.Ordinal)),
                It.IsAny<CancellationToken>()),
            Times.Once);
        this.context.Blog.Count().ShouldBe(2);
        Blog createdPost = this.context.Blog.Single(x => x.slug.StartsWith("top-5-articulos-endocrinologia-nutricion-"));
        createdPost.generadoPorIA.ShouldBe(true);
        createdPost.foto.ShouldBe("Blog4131.webp");
    }

    [TestMethod]
    public async Task EnsureMonthlyBlogEntryAsync_UsesConfiguredDefaultImage_WhenProvided()
    {
        var customOptions = Options.Create(new VercelAiSettings { DefaultImage = "CustomAi.webp" });
        var service = new BlogAiService(
            this.logger.Object,
            this.context,
            this.blogService,
            this.vercelAiClient.Object,
            this.frontiersArticleSource.Object,
            customOptions);

        this.frontiersArticleSource
            .Setup(source => source.GetRecentArticlesAsync(5, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new[]
            {
                new FrontiersArticle(
                    "Article one",
                    "https://www.frontiersin.org/articles/1",
                    "Summary",
                    DateTime.UtcNow.AddDays(-1),
                    "Frontiers in Nutrition"),
            });

        this.vercelAiClient
            .Setup(client => client.GenerateTextAsync(It.IsAny<string>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync("<p>Contenido</p>");

        await service.EnsureMonthlyBlogEntryAsync().ConfigureAwait(false);

        Blog createdPost = this.context.Blog.Single();
        createdPost.foto.ShouldBe("CustomAi.webp");
    }

    [TestMethod]
    public async Task EnsureMonthlyBlogEntryAsync_DoesNotCreatePost_WhenVercelAiReturnsEmpty()
    {
        this.frontiersArticleSource
            .Setup(source => source.GetRecentArticlesAsync(5, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new[]
            {
                new FrontiersArticle(
                    "Article one",
                    "https://www.frontiersin.org/articles/1",
                    "Summary",
                    DateTime.UtcNow.AddDays(-1),
                    "Frontiers in Endocrinology"),
            });

        this.vercelAiClient
            .Setup(client => client.GenerateTextAsync(It.IsAny<string>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync("   ");

        await this.testClass.EnsureMonthlyBlogEntryAsync().ConfigureAwait(false);

        this.context.Blog.Count().ShouldBe(0);
    }

    [TestMethod]
    public async Task EnsureMonthlyBlogEntryAsync_DoesNotCreatePost_WhenNoFrontiersArticlesAreAvailable()
    {
        this.frontiersArticleSource
            .Setup(source => source.GetRecentArticlesAsync(5, It.IsAny<CancellationToken>()))
            .ReturnsAsync(Array.Empty<FrontiersArticle>());

        await this.testClass.EnsureMonthlyBlogEntryAsync().ConfigureAwait(false);

        this.vercelAiClient.Verify(client => client.GenerateTextAsync(It.IsAny<string>(), It.IsAny<CancellationToken>()), Times.Never);
        this.context.Blog.Count().ShouldBe(0);
    }

    private static string RandomString(int length)
    {
        Random random = new();
        const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        return new string(Enumerable.Repeat(chars, length)
            .Select(s => s[random.Next(s.Length)]).ToArray());
    }
}
