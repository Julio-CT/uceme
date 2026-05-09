using System.Threading;
using System.Threading.Tasks;

namespace Uceme.Library.Services;

public interface IVercelAiClient
{
    Task<string> GenerateTextAsync(string prompt, CancellationToken cancellationToken = default);
}
