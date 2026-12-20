using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Threading;
using System.Threading.Tasks;
using System.Xml;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Uceme.Model.Settings;

namespace Uceme.Library.Services;

public class FrontiersRssArticleSource : IFrontiersArticleSource
{
    private const int LookbackDays = 31;

    private readonly HttpClient httpClient;
    private readonly ILogger<FrontiersRssArticleSource> logger;
    private readonly FrontiersRssSettings settings;

    public FrontiersRssArticleSource(
        HttpClient httpClient,
        ILogger<FrontiersRssArticleSource> logger,
        IOptions<FrontiersRssSettings>? options = null)
    {
        this.httpClient = httpClient ?? throw new ArgumentNullException(nameof(httpClient));
        this.logger = logger ?? throw new ArgumentNullException(nameof(logger));
        this.settings = options?.Value ?? new FrontiersRssSettings();
    }

    public async Task<IReadOnlyList<FrontiersArticle>> GetRecentArticlesAsync(int count, CancellationToken cancellationToken = default)
    {
        if (count <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(count));
        }

        DateTime cutoff = DateTime.UtcNow.AddDays(-LookbackDays);
        var feedTasks = new[]
        {
            this.FetchFeedArticlesAsync(this.settings.EndocrinologyFeedUrl, "Frontiers in Endocrinology", cutoff, cancellationToken),
            this.FetchFeedArticlesAsync(this.settings.NutritionFeedUrl, "Frontiers in Nutrition", cutoff, cancellationToken),
        };

        IReadOnlyList<FrontiersArticle>[] feedResults = await Task.WhenAll(feedTasks).ConfigureAwait(false);

        return feedResults
            .SelectMany(articles => articles)
            .OrderByDescending(article => article.PublishedDate)
            .DistinctBy(article => article.Link, StringComparer.OrdinalIgnoreCase)
            .Take(count)
            .ToList();
    }

    private async Task<IReadOnlyList<FrontiersArticle>> FetchFeedArticlesAsync(
        Uri feedUrl,
        string journalName,
        DateTime cutoff,
        CancellationToken cancellationToken)
    {
        if (feedUrl is null)
        {
            return Array.Empty<FrontiersArticle>();
        }

        try
        {
            string xml = await this.httpClient.GetStringAsync(feedUrl, cancellationToken).ConfigureAwait(false);
            return FrontiersRssFeedParser.Parse(xml, journalName, cutoff);
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or InvalidOperationException or XmlException)
        {
            this.logger.LogWarning(ex, "Failed to fetch Frontiers RSS feed from {FeedUrl}.", feedUrl);
            return Array.Empty<FrontiersArticle>();
        }
    }
}
