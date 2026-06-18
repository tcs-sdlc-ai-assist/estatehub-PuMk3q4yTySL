using EstateHub.DTOs;
using EstateHub.Infrastructure;
using EstateHub.Models;
using MongoDB.Driver;

namespace EstateHub.Services;

public class CalendarService : ICalendarService
{
    private readonly MongoDbContext _context;

    public CalendarService(MongoDbContext context)
    {
        _context = context;
    }

    public async Task<CalendarViewResponse> GetCalendarAsync(string agentId, string brokerageId, DateTime startDate, DateTime endDate)
    {
        var filter = Builders<Viewing>.Filter.And(
            Builders<Viewing>.Filter.Eq(v => v.AgentId, agentId),
            Builders<Viewing>.Filter.Eq(v => v.BrokerageId, brokerageId),
            Builders<Viewing>.Filter.Gte(v => v.ProposedTime, startDate),
            Builders<Viewing>.Filter.Lte(v => v.ProposedTime, endDate));

        var viewings = await _context.Viewings
            .Find(filter)
            .SortBy(v => v.ProposedTime)
            .ToListAsync();

        var leadIds = viewings.Select(v => v.LeadId).Distinct().ToList();
        var listingIds = viewings.Select(v => v.ListingId).Distinct().ToList();

        var leads = await _context.Leads
            .Find(Builders<Lead>.Filter.In(l => l.Id, leadIds))
            .ToListAsync();

        var listings = await _context.Listings
            .Find(Builders<Listing>.Filter.In(l => l.Id, listingIds))
            .ToListAsync();

        var leadLookup = leads.ToDictionary(l => l.Id, l => l.Name);
        var listingLookup = listings.ToDictionary(l => l.Id, l => l.Title);

        var entries = viewings.Select(v => new CalendarEntry
        {
            ViewingId = v.Id,
            LeadName = leadLookup.GetValueOrDefault(v.LeadId, "Unknown"),
            ListingTitle = listingLookup.GetValueOrDefault(v.ListingId, "Unknown"),
            ProposedTime = v.ProposedTime,
            ConfirmedTime = v.ConfirmedTime,
            Status = v.Status
        }).ToList();

        return new CalendarViewResponse
        {
            Entries = entries
        };
    }
}
