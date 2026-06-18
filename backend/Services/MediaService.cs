using EstateHub.DTOs;
using EstateHub.Exceptions;
using EstateHub.Infrastructure;
using EstateHub.Models;
using MongoDB.Driver;

namespace EstateHub.Services;

public class MediaService : IMediaService
{
    private readonly MongoDbContext _context;

    public MediaService(MongoDbContext context)
    {
        _context = context;
    }

    public Task<PresignResult> GetPresignedUrlAsync(MediaPresignRequest request, string agentId)
    {
        var bucket = "estatehub-media";
        var key = $"{agentId}/{Guid.NewGuid()}/{request.Filename}";

        var result = new PresignResult
        {
            UploadUrl = $"https://s3.example.com/{bucket}/{key}?presigned=true",
            PublicUrl = $"https://cdn.example.com/{key}",
            Key = key
        };

        return Task.FromResult(result);
    }

    public async Task ReorderMediaAsync(string listingId, List<int> newOrder, string agentId, string brokerageId)
    {
        var listing = await _context.Listings
            .Find(l => l.Id == listingId && !l.IsDeleted)
            .FirstOrDefaultAsync();

        if (listing is null)
        {
            throw new NotFoundException("Listing", listingId);
        }

        VerifyOwnership(listing, agentId, brokerageId);

        if (newOrder.Count != listing.MediaItems.Count)
        {
            throw new EstateHub.Exceptions.ValidationException("New order must contain the same number of items as existing media.");
        }

        var reordered = new List<Media>(listing.MediaItems.Count);
        for (int i = 0; i < newOrder.Count; i++)
        {
            var sourceIndex = newOrder[i];
            if (sourceIndex < 0 || sourceIndex >= listing.MediaItems.Count)
            {
                throw new EstateHub.Exceptions.ValidationException($"Invalid media index: {sourceIndex}.");
            }

            var media = listing.MediaItems[sourceIndex];
            media.Order = i;
            reordered.Add(media);
        }

        var update = Builders<Listing>.Update
            .Set(l => l.MediaItems, reordered)
            .Set(l => l.UpdatedAt, DateTime.UtcNow);

        await _context.Listings.UpdateOneAsync(l => l.Id == listingId, update);
    }

    public async Task SetCoverPhotoAsync(string listingId, int mediaIndex, string agentId, string brokerageId)
    {
        var listing = await _context.Listings
            .Find(l => l.Id == listingId && !l.IsDeleted)
            .FirstOrDefaultAsync();

        if (listing is null)
        {
            throw new NotFoundException("Listing", listingId);
        }

        VerifyOwnership(listing, agentId, brokerageId);

        if (mediaIndex < 0 || mediaIndex >= listing.MediaItems.Count)
        {
            throw new EstateHub.Exceptions.ValidationException($"Invalid media index: {mediaIndex}.");
        }

        for (int i = 0; i < listing.MediaItems.Count; i++)
        {
            listing.MediaItems[i].IsCover = (i == mediaIndex);
        }

        var update = Builders<Listing>.Update
            .Set(l => l.MediaItems, listing.MediaItems)
            .Set(l => l.UpdatedAt, DateTime.UtcNow);

        await _context.Listings.UpdateOneAsync(l => l.Id == listingId, update);
    }

    private static void VerifyOwnership(Listing listing, string agentId, string brokerageId)
    {
        if (listing.AgentId != agentId || listing.BrokerageId != brokerageId)
        {
            throw new AuthorizationException("You do not have permission to modify this listing.");
        }
    }
}
