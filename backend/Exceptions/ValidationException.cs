namespace EstateHub.Exceptions;

public class ValidationException : Exception
{
    public new string Message { get; }
    public List<string>? Details { get; }

    public ValidationException(string message) : base(message)
    {
        Message = message;
        Details = null;
    }

    public ValidationException(string message, List<string> details) : base(message)
    {
        Message = message;
        Details = details;
    }
}
