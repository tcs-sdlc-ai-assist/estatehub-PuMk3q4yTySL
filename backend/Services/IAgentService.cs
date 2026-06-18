using EstateHub.Models;

namespace EstateHub.Services;

public interface IAgentService
{
    Task<Agent?> GetByIdAsync(string id);
    Task<bool> IsAuthorizedAsync(string agentId, string brokerageId);
    Task<List<Agent>> GetByBrokerageAsync(string brokerageId);
}
