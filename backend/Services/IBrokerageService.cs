using EstateHub.Models;

namespace EstateHub.Services;

public interface IBrokerageService
{
    Task<Brokerage?> GetByIdAsync(string id);
}
