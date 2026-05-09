using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Moq;
using Shouldly;
using Uceme.Library.Services;
using Uceme.Model.Data;
using Uceme.Model.Models;

namespace Uceme.Library.Tests.Services;

[TestClass]
public class BlogAiServiceTests
{
    private ApplicationDbContext context = null!;
    private Mock<ILogger<BlogAiService>> logger = null!;
    private Mock<ILogger<BlogService>> blogLogger = null!;
    private Mock<IVercelAiClient> vercelAiClient = null!;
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
        this.blogService = new BlogService(this.blogLogger.Object, this.context);
        this.testClass = new BlogAiService(this.logger.Object, this.context, this.blogService, this.vercelAiClient.Object);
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

        this.vercelAiClient
            .Setup(client => client.GenerateTextAsync(It.IsAny<string>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync("<p>Resultados de los 5 artículos más populares...</p>");

        await this.testClass.EnsureMonthlyBlogEntryAsync().ConfigureAwait(false);

        this.vercelAiClient.Verify(client => client.GenerateTextAsync(It.IsAny<string>(), It.IsAny<CancellationToken>()), Times.Once);
        this.context.Blog.Count().ShouldBe(2);
        this.context.Blog.Any(x => x.slug.StartsWith("top-5-articulos-endocrinologia-nutricion-")).ShouldBeTrue();
    }

    private static string RandomString(int length)
    {
        Random random = new();
        const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        return new string(Enumerable.Repeat(chars, length)
            .Select(s => s[random.Next(s.Length)]).ToArray());
    }
}
