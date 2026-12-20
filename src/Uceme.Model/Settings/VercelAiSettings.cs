using System;

namespace Uceme.Model.Settings;

public class VercelAiSettings
{
    public string? ApiKey { get; set; }

    public string? Model { get; set; }

    public Uri? BaseUrl { get; set; }

    public string? DefaultImage { get; set; }
}
