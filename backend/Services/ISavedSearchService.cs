using EstateHub.DTOs;
using EstateHub.Models;

namespace EstateHub.Services;

public interface ISavedSearchService
{
    Task<SavedSearch> CreateSavedSearchAsync(SavedSearchCreateRequest request);

    Task UnsubscribeAsync(string id);

    Task TriggerAlertsAsync();
}
