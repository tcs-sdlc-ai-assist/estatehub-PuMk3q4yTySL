using EstateHub.DTOs;
using EstateHub.Services;

namespace EstateHub.Endpoints;

public static class SavedSearchEndpoints
{
    public static IEndpointRouteBuilder MapSavedSearchEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1/saved-searches");

        group.MapPost("/", CreateSavedSearch);
        group.MapPost("/{id}/unsubscribe", Unsubscribe);

        return app;
    }

    private static async Task<IResult> CreateSavedSearch(
        SavedSearchCreateRequest request,
        ISavedSearchService savedSearchService)
    {
        var savedSearch = await savedSearchService.CreateSavedSearchAsync(request);

        return Results.Created($"/api/v1/saved-searches/{savedSearch.Id}", savedSearch);
    }

    private static async Task<IResult> Unsubscribe(
        string id,
        ISavedSearchService savedSearchService)
    {
        await savedSearchService.UnsubscribeAsync(id);

        return Results.Ok(new { message = "Successfully unsubscribed" });
    }
}
