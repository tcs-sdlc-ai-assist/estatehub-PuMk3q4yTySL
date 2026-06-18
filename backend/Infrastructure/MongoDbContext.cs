using Microsoft.Extensions.Configuration;
using MongoDB.Driver;
using EstateHub.Models;

namespace EstateHub.Infrastructure;

public class MongoDbContext
{
    private readonly IMongoDatabase _database;

    public MongoDbContext(IConfiguration configuration)
    {
        var connectionString = configuration["MongoDb:ConnectionString"];
        var databaseName = configuration["MongoDb:DatabaseName"];

        var client = new MongoClient(connectionString);
        _database = client.GetDatabase(databaseName);
    }

    public IMongoDatabase Database => _database;

    public IMongoCollection<Listing> Listings => _database.GetCollection<Listing>("listings");

    public IMongoCollection<Lead> Leads => _database.GetCollection<Lead>("leads");

    public IMongoCollection<Viewing> Viewings => _database.GetCollection<Viewing>("viewings");

    public IMongoCollection<Agent> Agents => _database.GetCollection<Agent>("agents");

    public IMongoCollection<Brokerage> Brokerages => _database.GetCollection<Brokerage>("brokerages");

    public IMongoCollection<SavedSearch> SavedSearches => _database.GetCollection<SavedSearch>("savedSearches");
}
