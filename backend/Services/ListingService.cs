using EstateHub.DTOs;
using EstateHub.Exceptions;
using EstateHub.Infrastructure;
using EstateHub.Models;
using MongoDB.Driver;

namespace EstateHub.Services;

public class ListingService : IListingService
{
    private readonly MongoDbContext _context;

    public ListingService(MongoDbContext context)
    {
        _context = context;
    }

    public async Task<PaginatedResponse<ListingResponse>> SearchListingsAsync(
        double[]? bbox,
        int? minPrice,
        int? maxPrice,
        int? beds,
        string? type,
        string? sort,
        int page = 1,
        int pageSize = 20)
    {
        var filterBuilder = Builders<Listing>.Filter;
        var filters = new List<FilterDefinition<Listing>>
        {
            filterBuilder.Eq(l => l.IsDeleted, false)
        };

        if (bbox is { Length: 4 })
        {
            double west = bbox[0];
            double south = bbox[1];
            double east = bbox[2];
            double north = bbox[3];

            filters.Add(filterBuilder.And(
                filterBuilder.Gte("location.coordinates.0", west),
                filterBuilder.Lte("location.coordinates.0", east),
                filterBuilder.Gte("location.coordinates.1", south),
                filterBuilder.Lte("location.coordinates.1", north)
            ));
        }

        if (minPrice.HasValue)
        {
            filters.Add(filterBuilder.Gte(l => l.Price, minPrice.Value));
        }

        if (maxPrice.HasValue)
        {
            filters.Add(filterBuilder.Lte(l => l.Price, maxPrice.Value));
        }

        if (beds.HasValue)
        {
            filters.Add(filterBuilder.Gte(l => l.Beds, beds.Value));
        }

        if (!string.IsNullOrWhiteSpace(type) && Enum.TryParse<ListingType>(type, ignoreCase: true, out var listingType))
        {
            filters.Add(filterBuilder.Eq(l => l.Type, listingType));
        }

        var combinedFilter = filterBuilder.And(filters);

        SortDefinition<Listing> sortDefinition = sort?.ToLowerInvariant() switch
        {
            "price_asc" => Builders<Listing>.Sort.Ascending(l => l.Price),
            "price_desc" => Builders<Listing>.Sort.Descending(l => l.Price),
            "date_desc" => Builders<Listing>.Sort.Descending(l => l.CreatedAt),
            "date_asc" => Builders<Listing>.Sort.Ascending(l => l.CreatedAt),
            _ => Builders<Listing>.Sort.Descending(l => l.CreatedAt)
        };

        var totalCount = await _context.Listings.CountDocumentsAsync(combinedFilter);

        var skip = (page - 1) * pageSize;
        var listings = await _context.Listings
            .Find(combinedFilter)
            .Sort(sortDefinition)
            .Skip(skip)
            .Limit(pageSize)
            .ToListAsync();

        return new PaginatedResponse<ListingResponse>
        {
            Items = listings.Select(MapToResponse).ToList(),
            TotalCount = (int)totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<ListingResponse> GetListingByIdAsync(string id)
    {
        var listing = await _context.Listings
            .Find(l => l.Id == id && !l.IsDeleted)
            .FirstOrDefaultAsync();

        if (listing is null)
        {
            throw new NotFoundException("Listing", id);
        }

        return MapToResponse(listing);
    }

    public async Task<ListingResponse> CreateListingAsync(ListingCreateRequest request, string agentId, string brokerageId)
    {
        var now = DateTime.UtcNow;

        var listing = new Listing
        {
            Title = request.Title,
            Type = request.Type,
            Price = request.Price,
            Beds = request.Beds,
            Baths = request.Baths,
            Area = request.Area,
            Amenities = request.Amenities ?? new List<string>(),
            Location = new GeoJsonPoint
            {
                Type = "Point",
                Coordinates = new[] { request.Longitude, request.Latitude }
            },
            Description = request.Description,
            AgentId = agentId,
            BrokerageId = brokerageId,
            IsDeleted = false,
            CreatedAt = now,
            UpdatedAt = now
        };

        await _context.Listings.InsertOneAsync(listing);

        return MapToResponse(listing);
    }

    public async Task<ListingResponse> UpdateListingAsync(string id, ListingUpdateRequest request, string agentId, string brokerageId)
    {
        var listing = await _context.Listings
            .Find(l => l.Id == id && !l.IsDeleted)
            .FirstOrDefaultAsync();

        if (listing is null)
        {
            throw new NotFoundException("Listing", id);
        }

        VerifyOwnership(listing, agentId, brokerageId);

        if (request.Title is not null)
            listing.Title = request.Title;

        if (request.Type.HasValue)
            listing.Type = request.Type.Value;

        if (request.Price.HasValue)
            listing.Price = request.Price.Value;

        if (request.Beds.HasValue)
            listing.Beds = request.Beds.Value;

        if (request.Baths.HasValue)
            listing.Baths = request.Baths.Value;

        if (request.Area.HasValue)
            listing.Area = request.Area.Value;

        if (request.Amenities is not null)
            listing.Amenities = request.Amenities;

        if (request.Longitude.HasValue && request.Latitude.HasValue)
        {
            listing.Location = new GeoJsonPoint
            {
                Type = "Point",
                Coordinates = new[] { request.Longitude.Value, request.Latitude.Value }
            };
        }

        if (request.Description is not null)
            listing.Description = request.Description;

        listing.UpdatedAt = DateTime.UtcNow;

        await _context.Listings.ReplaceOneAsync(
            l => l.Id == id,
            listing);

        return MapToResponse(listing);
    }

    public async Task DeleteListingAsync(string id, string agentId, string brokerageId)
    {
        var listing = await _context.Listings
            .Find(l => l.Id == id && !l.IsDeleted)
            .FirstOrDefaultAsync();

        if (listing is null)
        {
            throw new NotFoundException("Listing", id);
        }

        VerifyOwnership(listing, agentId, brokerageId);

        var update = Builders<Listing>.Update
            .Set(l => l.IsDeleted, true)
            .Set(l => l.UpdatedAt, DateTime.UtcNow);

        await _context.Listings.UpdateOneAsync(l => l.Id == id, update);
    }

    private static void VerifyOwnership(Listing listing, string agentId, string brokerageId)
    {
        if (listing.AgentId != agentId || listing.BrokerageId != brokerageId)
        {
            throw new AuthorizationException("You do not have permission to modify this listing.");
        }
    }

    private static ListingResponse MapToResponse(Listing listing)
    {
        return new ListingResponse
        {
            Id = listing.Id,
            Title = listing.Title,
            Type = listing.Type,
            Price = listing.Price,
            Beds = listing.Beds,
            Baths = listing.Baths,
            Area = listing.Area,
            Amenities = listing.Amenities,
            Longitude = listing.Location.Coordinates.Length > 0 ? listing.Location.Coordinates[0] : 0,
            Latitude = listing.Location.Coordinates.Length > 1 ? listing.Location.Coordinates[1] : 0,
            Description = listing.Description,
            Media = listing.MediaItems.Select(m => new MediaResponse
            {
                Url = m.Url,
                Caption = m.Caption,
                Order = m.Order,
                IsCover = m.IsCover
            }).ToList(),
            AgentId = listing.AgentId,
            BrokerageId = listing.BrokerageId,
            IsDeleted = listing.IsDeleted,
            CreatedAt = listing.CreatedAt,
            UpdatedAt = listing.UpdatedAt
        };
    }
}
