namespace EstateHub.Exceptions;

public class AuthorizationException : Exception
{
    public new string Message { get; }

    public AuthorizationException(string message) : base(message)
    {
        Message = message;
    }
}
