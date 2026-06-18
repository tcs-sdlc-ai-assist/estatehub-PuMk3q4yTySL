using EstateHub.Infrastructure;
using EstateHub.Models;
using MongoDB.Driver;

namespace EstateHub.Services;

public class AgentService : IAgentService
{
    private readonly MongoDbContext _context;

    public AgentService(MongoDbContext context)
    {
        _context = context;
    }

    public async Task<Agent?> GetByIdAsync(string id)
    {
        var filter = Builders<Agent>.Filter.Eq(a => a.Id, id);
        return await _context.Agents.Find(filter).FirstOrDefaultAsync();
    }

    public async Task<bool> IsAuthorizedAsync(string agentId, string brokerageId)
    {
        var agent = await GetByIdAsync(agentId);

        if (agent is null)
        {
            return false;
        }

        return agent.BrokerageId == brokerageId && agent.Active;
    }

    public async Task<List<Agent>> GetByBrokerageAsync(string brokerageId)
    {
        var filter = Builders<Agent>.Filter.And(
            Builders<Agent>.Filter.Eq(a => a.BrokerageId, brokerageId),
            Builders<Agent>.Filter.Eq(a => a.Active, true)
        );

        return await _context.Agents.Find(filter).ToListAsync();
    }
}
