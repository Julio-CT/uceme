using System;

namespace Uceme.Model.Settings;

public class FrontiersRssSettings
{
    public Uri EndocrinologyFeedUrl { get; set; } = new("https://www.frontiersin.org/journals/endocrinology/rss");

    public Uri NutritionFeedUrl { get; set; } = new("https://www.frontiersin.org/journals/nutrition/rss");
}
