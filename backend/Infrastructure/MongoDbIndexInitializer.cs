using MongoDB.Driver;
using EstateHub.Models;

namespace EstateHub.Infrastructure;

public static class MongoDbIndexInitializer
{
    public static async Task InitializeIndexesAsync(MongoDbContext context)
    {
        await CreateListingIndexesAsync(context.Listings);
        await CreateLeadIndexesAsync(context.Leads);
        await CreateViewingIndexesAsync(context.Viewings);
        await CreateAgentIndexesAsync(context.Agents);
        await CreateBrokerageIndexesAsync(context.Brokerages);
        await CreateSavedSearchIndexesAsync(context.SavedSearches);
    }

    private static async Task CreateListingIndexesAsync(IMongoCollection<Listing> collection)
    {
        var indexes = new List<CreateIndexModel<Listing>>
        {
            new CreateIndexModel<Listing>(
                Builders<Listing>.IndexKeys.Geo2DSphere(l => l.Location),
                new CreateIndexOptions { Name = "ix_location_2dsphere" }),

            new CreateIndexModel<Listing>(
                Builders<Listing>.IndexKeys
                    .Text(l => l.Title)
                    .Text(l => l.Description),
                new CreateIndexOptions { Name = "ix_title_description_text" }),

            new CreateIndexModel<Listing>(
                Builders<Listing>.IndexKeys
                    .Ascending(l => l.BrokerageId)
                    .Ascending(l => l.AgentId),
                new CreateIndexOptions { Name = "ix_brokerageId_agentId" })
        };

        await collection.Indexes.CreateManyAsync(indexes);
    }

    private static async Task CreateLeadIndexesAsync(IMongoCollection<Lead> collection)
    {
        var indexes = new List<CreateIndexModel<Lead>>
        {
            new CreateIndexModel<Lead>(
                Builders<Lead>.IndexKeys.Ascending(l => l.AgentId),
                new CreateIndexOptions { Name = "ix_agentId" }),

            new CreateIndexModel<Lead>(
                Builders<Lead>.IndexKeys.Ascending(l => l.BrokerageId),
                new CreateIndexOptions { Name = "ix_brokerageId" }),

            new CreateIndexModel<Lead>(
                Builders<Lead>.IndexKeys.Ascending(l => l.Stage),
                new CreateIndexOptions { Name = "ix_stage" }),

            new CreateIndexModel<Lead>(
                Builders<Lead>.IndexKeys.Ascending(l => l.CreatedAt),
                new CreateIndexOptions { Name = "ix_createdAt" })
        };

        await collection.Indexes.CreateManyAsync(indexes);
    }

    private static async Task CreateViewingIndexesAsync(IMongoCollection<Viewing> collection)
    {
        var indexes = new List<CreateIndexModel<Viewing>>
        {
            new CreateIndexModel<Viewing>(
                Builders<Viewing>.IndexKeys.Ascending(v => v.AgentId),
                new CreateIndexOptions { Name = "ix_agentId" }),

            new CreateIndexModel<Viewing>(
                Builders<Viewing>.IndexKeys.Ascending(v => v.ProposedTime),
                new CreateIndexOptions { Name = "ix_proposedTime" }),

            new CreateIndexModel<Viewing>(
                Builders<Viewing>.IndexKeys.Ascending(v => v.ConfirmedTime),
                new CreateIndexOptions { Name = "ix_confirmedTime" })
        };

        await collection.Indexes.CreateManyAsync(indexes);
    }

    private static async Task CreateAgentIndexesAsync(IMongoCollection<Agent> collection)
    {
        var indexes = new List<CreateIndexModel<Agent>>
        {
            new CreateIndexModel<Agent>(
                Builders<Agent>.IndexKeys.Ascending(a => a.BrokerageId),
                new CreateIndexOptions { Name = "ix_brokerageId" }),

            new CreateIndexModel<Agent>(
                Builders<Agent>.IndexKeys.Ascending(a => a.Email),
                new CreateIndexOptions { Name = "ix_email_unique", Unique = true })
        };

        await collection.Indexes.CreateManyAsync(indexes);
    }

    private static async Task CreateBrokerageIndexesAsync(IMongoCollection<Brokerage> collection)
    {
        var indexes = new List<CreateIndexModel<Brokerage>>
        {
            new CreateIndexModel<Brokerage>(
                Builders<Brokerage>.IndexKeys.Ascending(b => b.Name),
                new CreateIndexOptions { Name = "ix_name" })
        };

        await collection.Indexes.CreateManyAsync(indexes);
    }

    private static async Task CreateSavedSearchIndexesAsync(IMongoCollection<SavedSearch> collection)
    {
        var indexes = new List<CreateIndexModel<SavedSearch>>
        {
            new CreateIndexModel<SavedSearch>(
                Builders<SavedSearch>.IndexKeys.Ascending(s => s.Email),
                new CreateIndexOptions { Name = "ix_email" })
        };

        await collection.Indexes.CreateManyAsync(indexes);
    }
}
