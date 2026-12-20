using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Net;
using System.Text.RegularExpressions;
using System.Xml.Linq;

namespace Uceme.Library.Services;

public static class FrontiersRssFeedParser
{
    private const int SummaryMaxLength = 400;

    public static IReadOnlyList<FrontiersArticle> Parse(string xml, string journalName, DateTime cutoff)
    {
        if (string.IsNullOrWhiteSpace(xml))
        {
            return Array.Empty<FrontiersArticle>();
        }

        XDocument document = XDocument.Parse(xml);
        var articles = new List<FrontiersArticle>();

        foreach (XElement item in document.Descendants("item"))
        {
            string title = GetElementValue(item, "title");
            string link = GetElementValue(item, "link");
            string description = GetElementValue(item, "description");
            string pubDateText = GetElementValue(item, "pubDate");

            if (string.IsNullOrWhiteSpace(title) || string.IsNullOrWhiteSpace(link))
            {
                continue;
            }

            if (!TryParsePubDate(pubDateText, out DateTime publishedDate) || publishedDate < cutoff)
            {
                continue;
            }

            articles.Add(new FrontiersArticle(
                title.Trim(),
                link.Trim(),
                TruncateSummary(StripHtml(description)),
                publishedDate,
                journalName));
        }

        return articles;
    }

    private static string GetElementValue(XElement parent, string localName)
    {
        XElement? element = parent.Elements().FirstOrDefault(node =>
            string.Equals(node.Name.LocalName, localName, StringComparison.OrdinalIgnoreCase));

        return element?.Value ?? string.Empty;
    }

    private static bool TryParsePubDate(string pubDateText, out DateTime publishedDate)
    {
        if (DateTime.TryParse(
            pubDateText,
            CultureInfo.InvariantCulture,
            DateTimeStyles.AssumeUniversal | DateTimeStyles.AdjustToUniversal,
            out publishedDate))
        {
            return true;
        }

        publishedDate = default;
        return false;
    }

    private static string StripHtml(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return string.Empty;
        }

        string withoutTags = Regex.Replace(value, "<[^>]+>", " ", RegexOptions.Singleline);
        string decoded = WebUtility.HtmlDecode(withoutTags);
        return Regex.Replace(decoded, "\\s+", " ").Trim();
    }

    private static string TruncateSummary(string summary)
    {
        if (summary.Length <= SummaryMaxLength)
        {
            return summary;
        }

        return summary[..SummaryMaxLength].TrimEnd() + "...";
    }
}
