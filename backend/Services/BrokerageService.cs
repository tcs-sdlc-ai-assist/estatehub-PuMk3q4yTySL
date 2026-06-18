using EstateHub.Infrastructure;
using EstateHub.Models;
using MongoDB.Driver;

namespace EstateHub.Services;

public class BrokerageService : IBrokerageService
{
    private readonly MongoDbContext _context;

    public BrokerageService(MongoDbContext context)
    {
        _context = context;
    }

    public async Task<Brokerage?> GetByIdAsync(string id)
    {
        var filter = Builders<Brokerage>.Filter.Eq(b => b.Id, id);
        return await _context.Brokerages.Find(filter).FirstOrDefaultAsync();
    }
}
