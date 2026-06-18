using EstateHub.DTOs;
using EstateHub.Exceptions;
using EstateHub.Infrastructure;
using EstateHub.Models;
using Microsoft.Extensions.Logging;
using MongoDB.Driver;

namespace EstateHub.Services;

public class ViewingService : IViewingService
{
    private readonly MongoDbContext _context;
    private readonly IEmailService _emailService;
    private readonly ILogger<ViewingService> _logger;

    public ViewingService(
        MongoDbContext context,
        IEmailService emailService,
        ILogger<ViewingService> logger)
    {
        _context = context;
        _emailService = emailService;
        _logger = logger;
    }

    public async Task<ViewingResponse> ProposeViewingAsync(ViewingCreateRequest request, string agentId, string brokerageId)
    {
        if (request.ProposedTime <= DateTime.UtcNow)
        {
            throw new ValidationException("Proposed viewing time must be in the future");
        }

        var windowStart = request.ProposedTime.AddHours(-1);
        var windowEnd = request.ProposedTime.AddHours(1);

        var conflictFilter = Builders<Viewing>.Filter.And(
            Builders<Viewing>.Filter.Eq(v => v.AgentId, agentId),
            Builders<Viewing>.Filter.Ne(v => v.Status, ViewingStatus.Cancelled),
            Builders<Viewing>.Filter.Lt(v => v.ProposedTime, windowEnd),
            Builders<Viewing>.Filter.Gt(v => v.ProposedTime, windowStart));

        var existingConflict = await _context.Viewings
            .Find(conflictFilter)
            .FirstOrDefaultAsync();

        if (existingConflict != null)
        {
            throw new ConflictException("Agent already has a viewing scheduled within 1 hour of the proposed time");
        }

        var now = DateTime.UtcNow;
        var viewing = new Viewing
        {
            LeadId = request.LeadId,
            ListingId = request.ListingId,
            AgentId = agentId,
            BrokerageId = brokerageId,
            ProposedTime = request.ProposedTime,
            Status = ViewingStatus.Proposed,
            CreatedAt = now,
            UpdatedAt = now
        };

        await _context.Viewings.InsertOneAsync(viewing);

        _logger.LogInformation(
            "Viewing {ViewingId} proposed for lead {LeadId} on listing {ListingId}",
            viewing.Id, viewing.LeadId, viewing.ListingId);

        try
        {
            var lead = await _context.Leads
                .Find(l => l.Id == request.LeadId)
                .FirstOrDefaultAsync();

            var listing = await _context.Listings
                .Find(l => l.Id == request.ListingId)
                .FirstOrDefaultAsync();

            if (lead != null && listing != null)
            {
                await _emailService.SendViewingNotificationAsync(
                    lead.Email,
                    lead.Name,
                    listing.Title,
                    request.ProposedTime);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send viewing notification email for viewing {ViewingId}", viewing.Id);
        }

        return MapToResponse(viewing);
    }

    public async Task<ViewingResponse> UpdateViewingAsync(string id, ViewingUpdateRequest request, string agentId, string brokerageId)
    {
        var viewing = await _context.Viewings
            .Find(v => v.Id == id)
            .FirstOrDefaultAsync();

        if (viewing == null)
        {
            throw new NotFoundException("Viewing", id);
        }

        if (viewing.BrokerageId != brokerageId)
        {
            throw new AuthorizationException("Access denied to this viewing");
        }

        var updateBuilder = Builders<Viewing>.Update
            .Set(v => v.UpdatedAt, DateTime.UtcNow);

        if (request.Status.HasValue)
        {
            updateBuilder = updateBuilder.Set(v => v.Status, request.Status.Value);
        }

        if (request.ConfirmedTime.HasValue)
        {
            updateBuilder = updateBuilder.Set(v => v.ConfirmedTime, request.ConfirmedTime.Value);
        }

        if (request.Outcome != null)
        {
            updateBuilder = updateBuilder.Set(v => v.Outcome, request.Outcome);
        }

        await _context.Viewings.UpdateOneAsync(
            Builders<Viewing>.Filter.Eq(v => v.Id, id),
            updateBuilder);

        var updatedViewing = await _context.Viewings
            .Find(v => v.Id == id)
            .FirstOrDefaultAsync();

        _logger.LogInformation("Viewing {ViewingId} updated by agent {AgentId}", id, agentId);

        return MapToResponse(updatedViewing);
    }

    public async Task<PaginatedResponse<ViewingResponse>> GetViewingsByAgentAsync(
        string agentId,
        string brokerageId,
        int page = 1,
        int pageSize = 20)
    {
        var filter = Builders<Viewing>.Filter.And(
            Builders<Viewing>.Filter.Eq(v => v.AgentId, agentId),
            Builders<Viewing>.Filter.Eq(v => v.BrokerageId, brokerageId));

        var totalCount = await _context.Viewings.CountDocumentsAsync(filter);

        var viewings = await _context.Viewings
            .Find(filter)
            .SortByDescending(v => v.ProposedTime)
            .Skip((page - 1) * pageSize)
            .Limit(pageSize)
            .ToListAsync();

        return new PaginatedResponse<ViewingResponse>
        {
            Items = viewings.Select(MapToResponse).ToList(),
            TotalCount = (int)totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    private static ViewingResponse MapToResponse(Viewing viewing)
    {
        return new ViewingResponse
        {
            Id = viewing.Id,
            LeadId = viewing.LeadId,
            ListingId = viewing.ListingId,
            AgentId = viewing.AgentId,
            Status = viewing.Status,
            ProposedTime = viewing.ProposedTime,
            ConfirmedTime = viewing.ConfirmedTime,
            Outcome = viewing.Outcome,
            CreatedAt = viewing.CreatedAt
        };
    }
}
