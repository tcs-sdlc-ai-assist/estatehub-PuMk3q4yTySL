using EstateHub.DTOs;
using EstateHub.Services;

namespace EstateHub.Endpoints;

public static class ListingEndpoints
{
    public static IEndpointRouteBuilder MapListingEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1/listings");

        group.MapGet("/", SearchListings);
        group.MapGet("/{id}", GetListing);
        group.MapPost("/", CreateListing);
        group.MapPatch("/{id}", UpdateListing);
        group.MapDelete("/{id}", DeleteListing);

        return app;
    }

    private static async Task<IResult> SearchListings(
        string? bbox,
        int? minPrice,
        int? maxPrice,
        int? beds,
        string? type,
        string? sort,
        int? page,
        int? pageSize,
        IListingService listingService)
    {
        double[]? bboxArray = null;

        if (!string.IsNullOrWhiteSpace(bbox))
        {
            var parts = bbox.Split(',');

            if (parts.Length != 4)
            {
                return Results.BadRequest(new ErrorResponse
                {
                    Error = "bbox must contain exactly 4 comma-separated numbers (west,south,east,north)."
                });
            }

            bboxArray = new double[4];

            for (var i = 0; i < 4; i++)
            {
                if (!double.TryParse(parts[i].Trim(), System.Globalization.NumberStyles.Float,
                    System.Globalization.CultureInfo.InvariantCulture, out var value))
                {
                    return Results.BadRequest(new ErrorResponse
                    {
                        Error = $"bbox value at index {i} is not a valid number."
                    });
                }

                bboxArray[i] = value;
            }
        }

        var response = await listingService.SearchListingsAsync(
            bboxArray,
            minPrice,
            maxPrice,
            beds,
            type,
            sort,
            page ?? 1,
            pageSize ?? 20);

        return Results.Ok(response);
    }

    private static async Task<IResult> GetListing(
        string id,
        IListingService listingService)
    {
        var response = await listingService.GetListingByIdAsync(id);
        return Results.Ok(response);
    }

    private static async Task<IResult> CreateListing(
        ListingCreateRequest request,
        IListingService listingService,
        HttpContext context)
    {
        var agentId = context.Items["AgentId"] as string;
        var brokerageId = context.Items["BrokerageId"] as string;

        if (string.IsNullOrEmpty(agentId))
        {
            return Results.Unauthorized();
        }

        var response = await listingService.CreateListingAsync(request, agentId, brokerageId ?? string.Empty);
        return Results.Created($"/api/v1/listings/{response.Id}", response);
    }

    private static async Task<IResult> UpdateListing(
        string id,
        ListingUpdateRequest request,
        IListingService listingService,
        HttpContext context)
    {
        var agentId = context.Items["AgentId"] as string;
        var brokerageId = context.Items["BrokerageId"] as string;

        if (string.IsNullOrEmpty(agentId))
        {
            return Results.Unauthorized();
        }

        var response = await listingService.UpdateListingAsync(id, request, agentId, brokerageId ?? string.Empty);
        return Results.Ok(response);
    }

    private static async Task<IResult> DeleteListing(
        string id,
        IListingService listingService,
        HttpContext context)
    {
        var agentId = context.Items["AgentId"] as string;
        var brokerageId = context.Items["BrokerageId"] as string;

        if (string.IsNullOrEmpty(agentId))
        {
            return Results.Unauthorized();
        }

        await listingService.DeleteListingAsync(id, agentId, brokerageId ?? string.Empty);
        return Results.NoContent();
    }
}
