using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace Uceme.Library.Services;

public interface IFrontiersArticleSource
{
    Task<IReadOnlyList<FrontiersArticle>> GetRecentArticlesAsync(int count, CancellationToken cancellationToken = default);
}
