using System;

namespace Uceme.Library.Services;

public sealed class FrontiersArticle
{
    public FrontiersArticle(string title, string link, string summary, DateTime publishedDate, string journalName)
    {
        this.Title = title ?? throw new ArgumentNullException(nameof(title));
        this.Link = link ?? throw new ArgumentNullException(nameof(link));
        this.Summary = summary ?? string.Empty;
        this.PublishedDate = publishedDate;
        this.JournalName = journalName ?? throw new ArgumentNullException(nameof(journalName));
    }

    public string Title { get; }

    public string Link { get; }

    public string Summary { get; }

    public DateTime PublishedDate { get; }

    public string JournalName { get; }
}
