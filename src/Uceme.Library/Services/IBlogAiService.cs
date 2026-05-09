using System.Threading;
using System.Threading.Tasks;

namespace Uceme.Library.Services;

public interface IBlogAiService
{
    Task EnsureMonthlyBlogEntryAsync(CancellationToken cancellationToken = default);
}
