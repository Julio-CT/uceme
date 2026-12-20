using System;
using System.Net.Http;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Moq;
using Shouldly;
using Uceme.Library.Services;
using Uceme.Model.Settings;
using WireMock.RequestBuilders;
using WireMock.ResponseBuilders;
using WireMock.Server;

namespace Uceme.Library.Tests.Services;

[TestClass]
public class VercelAiClientTests
{
    private WireMockServer wireMockServer = null!;
    private HttpClient httpClient = null!;
    private VercelAiClient testClass = null!;

    [TestInitialize]
    public void SetUp()
    {
        this.wireMockServer = WireMockServer.Start();
        var settings = Options.Create(new VercelAiSettings
        {
            ApiKey = "test-api-key",
            Model = "gpt-4o-mini",
            BaseUrl = new Uri(this.wireMockServer.Url!),
        });

        this.httpClient = new HttpClient();
        var logger = new Mock<ILogger<VercelAiClient>>();
        this.testClass = new VercelAiClient(this.httpClient, settings, logger.Object);
    }

    [TestCleanup]
    public void TearDown()
    {
        this.httpClient.Dispose();
        this.wireMockServer.Stop();
        this.wireMockServer.Dispose();
    }

    [TestMethod]
    public async Task GenerateTextAsync_ReturnsMessageContent_WhenResponseUsesChoicesFormat()
    {
        this.wireMockServer
            .Given(Request.Create().WithPath("/chat/completions").UsingPost())
            .RespondWith(Response.Create()
                .WithStatusCode(200)
                .WithHeader("Content-Type", "application/json")
                .WithBody("""{"choices":[{"message":{"content":"Generated blog HTML"}}]}"""));

        string result = await this.testClass.GenerateTextAsync("Write a blog post", CancellationToken.None).ConfigureAwait(false);

        result.ShouldBe("Generated blog HTML");
    }

    [TestMethod]
    public async Task GenerateTextAsync_ReturnsText_WhenResponseUsesLegacyTextFormat()
    {
        this.wireMockServer
            .Given(Request.Create().WithPath("/chat/completions").UsingPost())
            .RespondWith(Response.Create()
                .WithStatusCode(200)
                .WithHeader("Content-Type", "application/json")
                .WithBody("""{"choices":[{"text":"Legacy generated text"}]}"""));

        string result = await this.testClass.GenerateTextAsync("Write a blog post", CancellationToken.None).ConfigureAwait(false);

        result.ShouldBe("Legacy generated text");
    }

    [TestMethod]
    public async Task GenerateTextAsync_ThrowsHttpRequestException_WhenResponseIsNotSuccessful()
    {
        this.wireMockServer
            .Given(Request.Create().WithPath("/chat/completions").UsingPost())
            .RespondWith(Response.Create()
                .WithStatusCode(500)
                .WithBody("Internal Server Error"));

        await Should.ThrowAsync<HttpRequestException>(() =>
            this.testClass.GenerateTextAsync("Write a blog post", CancellationToken.None)).ConfigureAwait(false);
    }

    [TestMethod]
    public async Task GenerateTextAsync_ThrowsArgumentNullException_WhenPromptIsEmpty()
    {
        await Should.ThrowAsync<ArgumentNullException>(() =>
            this.testClass.GenerateTextAsync(string.Empty, CancellationToken.None)).ConfigureAwait(false);
    }

    [TestMethod]
    public async Task GenerateTextAsync_ThrowsInvalidOperationException_WhenApiKeyIsMissing()
    {
        var settings = Options.Create(new VercelAiSettings
        {
            ApiKey = string.Empty,
            Model = "gpt-4o-mini",
            BaseUrl = new Uri(this.wireMockServer.Url!),
        });

        using var httpClient = new HttpClient();
        var logger = new Mock<ILogger<VercelAiClient>>();
        var client = new VercelAiClient(httpClient, settings, logger.Object);

        await Should.ThrowAsync<InvalidOperationException>(() =>
            client.GenerateTextAsync("Write a blog post", CancellationToken.None)).ConfigureAwait(false);
    }

    [TestMethod]
    public async Task GenerateTextAsync_ReturnsResult_WhenResponseUsesResultFormat()
    {
        this.wireMockServer
            .Given(Request.Create().WithPath("/chat/completions").UsingPost())
            .RespondWith(Response.Create()
                .WithStatusCode(200)
                .WithHeader("Content-Type", "application/json")
                .WithBody("""{"result":"Result format HTML"}"""));

        string result = await this.testClass.GenerateTextAsync("Write a blog post", CancellationToken.None).ConfigureAwait(false);

        result.ShouldBe("Result format HTML");
    }

    [TestMethod]
    public async Task GenerateTextAsync_ReturnsOutputContent_WhenResponseUsesOutputArrayFormat()
    {
        this.wireMockServer
            .Given(Request.Create().WithPath("/chat/completions").UsingPost())
            .RespondWith(Response.Create()
                .WithStatusCode(200)
                .WithHeader("Content-Type", "application/json")
                .WithBody("""{"output":[{"content":"Output object HTML"}]}"""));

        string result = await this.testClass.GenerateTextAsync("Write a blog post", CancellationToken.None).ConfigureAwait(false);

        result.ShouldBe("Output object HTML");
    }

    [TestMethod]
    public async Task GenerateTextAsync_ThrowsHttpRequestException_WhenResponseJsonIsInvalid()
    {
        this.wireMockServer
            .Given(Request.Create().WithPath("/chat/completions").UsingPost())
            .RespondWith(Response.Create()
                .WithStatusCode(200)
                .WithHeader("Content-Type", "application/json")
                .WithBody("not-json"));

        await Should.ThrowAsync<HttpRequestException>(() =>
            this.testClass.GenerateTextAsync("Write a blog post", CancellationToken.None)).ConfigureAwait(false);
    }
}
