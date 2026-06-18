using EstateHub.DTOs;
using EstateHub.Exceptions;
using EstateHub.Infrastructure;
using EstateHub.Models;
using Microsoft.Extensions.Logging;
using MongoDB.Driver;

namespace EstateHub.Services;

public class SavedSearchService : ISavedSearchService
{
    private readonly MongoDbContext _context;
    private readonly ILogger<SavedSearchService> _logger;

    public SavedSearchService(MongoDbContext context, ILogger<SavedSearchService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<SavedSearch> CreateSavedSearchAsync(SavedSearchCreateRequest request)
    {
        var savedSearch = new SavedSearch
        {
            Email = request.Email,
            Filters = request.Filters,
            CreatedAt = DateTime.UtcNow,
            LastAlertAt = null,
            IsUnsubscribed = false
        };

        await _context.SavedSearches.InsertOneAsync(savedSearch);

        _logger.LogInformation("Created saved search {SavedSearchId} for {Email}", savedSearch.Id, savedSearch.Email);

        return savedSearch;
    }

    public async Task UnsubscribeAsync(string id)
    {
        var savedSearch = await _context.SavedSearches
            .Find(s => s.Id == id)
            .FirstOrDefaultAsync();

        if (savedSearch is null)
        {
            throw new NotFoundException("SavedSearch", id);
        }

        var update = Builders<SavedSearch>.Update
            .Set(s => s.IsUnsubscribed, true);

        await _context.SavedSearches.UpdateOneAsync(s => s.Id == id, update);

        _logger.LogInformation("Unsubscribed saved search {SavedSearchId}", id);
    }

    public async Task TriggerAlertsAsync()
    {
        var activeSearches = await _context.SavedSearches
            .Find(s => !s.IsUnsubscribed)
            .ToListAsync();

        _logger.LogInformation("Processing {Count} active saved searches for alerts", activeSearches.Count);

        foreach (var search in activeSearches)
        {
            try
            {
                var sinceDate = search.LastAlertAt ?? search.CreatedAt;

                var filterBuilder = Builders<Listing>.Filter;
                var filters = new List<FilterDefinition<Listing>>
                {
                    filterBuilder.Eq(l => l.IsDeleted, false),
                    filterBuilder.Gt(l => l.CreatedAt, sinceDate)
                };

                if (search.Filters.MinPrice.HasValue)
                {
                    filters.Add(filterBuilder.Gte(l => l.Price, search.Filters.MinPrice.Value));
                }

                if (search.Filters.MaxPrice.HasValue)
                {
                    filters.Add(filterBuilder.Lte(l => l.Price, search.Filters.MaxPrice.Value));
                }

                if (search.Filters.Beds.HasValue)
                {
                    filters.Add(filterBuilder.Gte(l => l.Beds, search.Filters.Beds.Value));
                }

                if (!string.IsNullOrWhiteSpace(search.Filters.Type)
                    && Enum.TryParse<ListingType>(search.Filters.Type, ignoreCase: true, out var listingType))
                {
                    filters.Add(filterBuilder.Eq(l => l.Type, listingType));
                }

                var combinedFilter = filterBuilder.And(filters);

                var matchingListings = await _context.Listings
                    .Find(combinedFilter)
                    .Limit(50)
                    .ToListAsync();

                if (matchingListings.Count > 0)
                {
                    _logger.LogInformation(
                        "Found {MatchCount} new listings matching saved search {SavedSearchId} for {Email}",
                        matchingListings.Count,
                        search.Id,
                        search.Email);

                    // Stub: In production, send email via IEmailService
                    // await _emailService.SendSavedSearchAlertAsync(search.Email, matchingListings.Select(l => l.Title).ToList());
                }

                var updateLastAlert = Builders<SavedSearch>.Update
                    .Set(s => s.LastAlertAt, DateTime.UtcNow);

                await _context.SavedSearches.UpdateOneAsync(s => s.Id == search.Id, updateLastAlert);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error processing alerts for saved search {SavedSearchId}", search.Id);
            }
        }

        _logger.LogInformation("Completed alert processing for all active saved searches");
    }
}
