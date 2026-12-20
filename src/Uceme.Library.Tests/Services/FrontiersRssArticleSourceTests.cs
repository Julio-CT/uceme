using System;
using System.Globalization;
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
public class FrontiersRssArticleSourceTests
{
    private WireMockServer wireMockServer = null!;
    private HttpClient httpClient = null!;
    private Mock<ILogger<FrontiersRssArticleSource>> logger = null!;

    [TestInitialize]
    public void SetUp()
    {
        this.wireMockServer = WireMockServer.Start();
        this.httpClient = new HttpClient();
        this.logger = new Mock<ILogger<FrontiersRssArticleSource>>();
    }

    [TestCleanup]
    public void TearDown()
    {
        this.httpClient.Dispose();
        this.wireMockServer.Stop();
        this.wireMockServer.Dispose();
    }

    [TestMethod]
    public void ParseFeed_ReturnsRecentArticles_WithTitleLinkAndSummary()
    {
        string recentPubDate = DateTime.UtcNow.AddDays(-2).ToString("R", CultureInfo.InvariantCulture);
        string oldPubDate = DateTime.UtcNow.AddDays(-90).ToString("R", CultureInfo.InvariantCulture);

        string xml = $"""
            <rss version="2.0">
              <channel>
                <item>
                  <title><![CDATA[Recent endocrine article]]></title>
                  <link>https://www.frontiersin.org/articles/10.3389/fendo.2026.1234567</link>
                  <description><![CDATA[<p>Important findings &amp; hormones.</p>]]></description>
                  <pubDate>{recentPubDate}</pubDate>
                </item>
                <item>
                  <title><![CDATA[Old article]]></title>
                  <link>https://www.frontiersin.org/articles/10.3389/fendo.2025.9999999</link>
                  <description><![CDATA[Outdated content]]></description>
                  <pubDate>{oldPubDate}</pubDate>
                </item>
              </channel>
            </rss>
            """;

        var articles = FrontiersRssFeedParser.Parse(
            xml,
            "Frontiers in Endocrinology",
            DateTime.UtcNow.AddDays(-31));

        articles.Count.ShouldBe(1);
        articles[0].Title.ShouldBe("Recent endocrine article");
        articles[0].Link.ShouldBe("https://www.frontiersin.org/articles/10.3389/fendo.2026.1234567");
        articles[0].Summary.ShouldContain("Important findings & hormones.");
        articles[0].JournalName.ShouldBe("Frontiers in Endocrinology");
    }

    [TestMethod]
    public void ParseFeed_ReturnsEmptyList_WhenXmlHasNoMatchingItems()
    {
        string xml = """
            <rss version="2.0">
              <channel></channel>
            </rss>
            """;

        var articles = FrontiersRssFeedParser.Parse(
            xml,
            "Frontiers in Nutrition",
            DateTime.UtcNow.AddDays(-31));

        articles.Count.ShouldBe(0);
    }

    [TestMethod]
    public async Task GetRecentArticlesAsync_MergesDeduplicatesAndOrdersFeedsFromWireMock()
    {
        string newestDate = DateTime.UtcNow.AddDays(-1).ToString("R", CultureInfo.InvariantCulture);
        string middleDate = DateTime.UtcNow.AddDays(-3).ToString("R", CultureInfo.InvariantCulture);
        string olderDate = DateTime.UtcNow.AddDays(-5).ToString("R", CultureInfo.InvariantCulture);
        string staleDate = DateTime.UtcNow.AddDays(-45).ToString("R", CultureInfo.InvariantCulture);

        this.wireMockServer
            .Given(Request.Create().WithPath("/journals/endocrinology/rss").UsingGet())
            .RespondWith(Response.Create()
                .WithStatusCode(200)
                .WithHeader("Content-Type", "application/rss+xml")
                .WithBody($"""
                    <rss version="2.0">
                      <channel>
                        <item>
                          <title>Endo middle</title>
                          <link>https://www.frontiersin.org/articles/shared</link>
                          <description>Endo summary</description>
                          <pubDate>{middleDate}</pubDate>
                        </item>
                        <item>
                          <title>Endo older</title>
                          <link>https://www.frontiersin.org/articles/endo-older</link>
                          <description>Older summary</description>
                          <pubDate>{olderDate}</pubDate>
                        </item>
                        <item>
                          <title>Endo stale</title>
                          <link>https://www.frontiersin.org/articles/endo-stale</link>
                          <description>Stale summary</description>
                          <pubDate>{staleDate}</pubDate>
                        </item>
                      </channel>
                    </rss>
                    """));

        this.wireMockServer
            .Given(Request.Create().WithPath("/journals/nutrition/rss").UsingGet())
            .RespondWith(Response.Create()
                .WithStatusCode(200)
                .WithHeader("Content-Type", "application/rss+xml")
                .WithBody($"""
                    <rss version="2.0">
                      <channel>
                        <item>
                          <title>Nutrition newest</title>
                          <link>https://www.frontiersin.org/articles/nutr-newest</link>
                          <description>Newest summary</description>
                          <pubDate>{newestDate}</pubDate>
                        </item>
                        <item>
                          <title>Nutrition duplicate</title>
                          <link>HTTPS://WWW.FRONTIERSIN.ORG/ARTICLES/SHARED</link>
                          <description>Duplicate link</description>
                          <pubDate>{olderDate}</pubDate>
                        </item>
                      </channel>
                    </rss>
                    """));

        var source = this.CreateSource();
        var articles = await source.GetRecentArticlesAsync(2, CancellationToken.None).ConfigureAwait(false);

        articles.Count.ShouldBe(2);
        articles[0].Title.ShouldBe("Nutrition newest");
        articles[0].JournalName.ShouldBe("Frontiers in Nutrition");
        articles[1].Title.ShouldBe("Endo middle");
        articles[1].JournalName.ShouldBe("Frontiers in Endocrinology");
    }

    [TestMethod]
    public async Task GetRecentArticlesAsync_ReturnsHealthyFeedArticles_WhenOtherFeedFails()
    {
        string recentDate = DateTime.UtcNow.AddDays(-2).ToString("R", CultureInfo.InvariantCulture);

        this.wireMockServer
            .Given(Request.Create().WithPath("/journals/endocrinology/rss").UsingGet())
            .RespondWith(Response.Create().WithStatusCode(500).WithBody("Server Error"));

        this.wireMockServer
            .Given(Request.Create().WithPath("/journals/nutrition/rss").UsingGet())
            .RespondWith(Response.Create()
                .WithStatusCode(200)
                .WithHeader("Content-Type", "application/rss+xml")
                .WithBody($"""
                    <rss version="2.0">
                      <channel>
                        <item>
                          <title>Nutrition surviving article</title>
                          <link>https://www.frontiersin.org/articles/nutr-1</link>
                          <description>Surviving summary</description>
                          <pubDate>{recentDate}</pubDate>
                        </item>
                      </channel>
                    </rss>
                    """));

        var source = this.CreateSource();
        var articles = await source.GetRecentArticlesAsync(5, CancellationToken.None).ConfigureAwait(false);

        articles.Count.ShouldBe(1);
        articles[0].Title.ShouldBe("Nutrition surviving article");
    }

    [TestMethod]
    public async Task GetRecentArticlesAsync_ReturnsEmptyList_WhenFeedXmlIsInvalid()
    {
        this.wireMockServer
            .Given(Request.Create().WithPath("/journals/endocrinology/rss").UsingGet())
            .RespondWith(Response.Create().WithStatusCode(200).WithBody("not valid xml <<<"));

        this.wireMockServer
            .Given(Request.Create().WithPath("/journals/nutrition/rss").UsingGet())
            .RespondWith(Response.Create().WithStatusCode(404));

        var source = this.CreateSource();
        var articles = await source.GetRecentArticlesAsync(5, CancellationToken.None).ConfigureAwait(false);

        articles.ShouldBeEmpty();
    }

    [TestMethod]
    public async Task GetRecentArticlesAsync_ThrowsArgumentOutOfRangeException_WhenCountIsNotPositive()
    {
        var source = this.CreateSource();

        await Should.ThrowAsync<ArgumentOutOfRangeException>(() =>
            source.GetRecentArticlesAsync(0, CancellationToken.None)).ConfigureAwait(false);
    }

    private FrontiersRssArticleSource CreateSource()
    {
        var settings = Options.Create(new FrontiersRssSettings
        {
            EndocrinologyFeedUrl = new Uri($"{this.wireMockServer.Url}/journals/endocrinology/rss"),
            NutritionFeedUrl = new Uri($"{this.wireMockServer.Url}/journals/nutrition/rss"),
        });

        return new FrontiersRssArticleSource(this.httpClient, this.logger.Object, settings);
    }
}
