using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.OpenIdConnect;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Artemis.RealEstate.Security.Service.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        IConfiguration _configuration;
        ILocalGroupService _localGroupService;

        public AuthController(IConfiguration configuration, ILocalGroupService localGroupService)
        {
            _configuration = configuration;
            _localGroupService = localGroupService;
        }

        [HttpGet("login")]
        public IActionResult Login(string returnUrl = "/")
        {
            return Challenge(new AuthenticationProperties { RedirectUri = returnUrl },
                OpenIdConnectDefaults.AuthenticationScheme);
        }

        [Authorize]
        [HttpGet("session")]

        public IActionResult Session()
        {
            var name = User.FindFirst("name")?.Value ?? User.Identity?.Name;

            var userId = User.FindFirst("oid")?.Value
                           ?? User.FindFirst("sub")?.Value
                           ?? User.FindFirst("http://schemas.microsoft.com/identity/claims/objectidentifier")?.Value
                           ?? User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;

            var groupIds = User.FindAll("groups").Select(s => s.Value).ToList();

            var localGroupNames = _localGroupService.GetLocalGroupsFromIdentityGroupIds(groupIds);
            return new JsonResult(new { authenticated = true, name, id = userId, roles = localGroupNames });
        }

        [HttpPost("logout")]
        //[ValidateAntiForgeryToken]
        public async Task<IActionResult> Logout()
        {
            var postLogoutRedirectUrl = _configuration["PostLogoutRedirectUrl"] ?? "/";

            //Where the user should return after full sign-out
            var props = new AuthenticationProperties { RedirectUri = postLogoutRedirectUrl };

            //If you need to expire the cookie immediately (safe extra step)
            await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);

            // This returns a SignOutResult which triggers the OIDC handler to redirect the browser
            // to the IdP end_session_endpoint, and will also sign out the local cookie.
            return SignOut(props, CookieAuthenticationDefaults.AuthenticationScheme, OpenIdConnectDefaults.AuthenticationScheme);
        }
    }
}
