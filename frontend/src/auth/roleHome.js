export function roleHome(role) {
    if (role === "OWNER") return "/owner";
    if (role === "DELIVERY") return "/delivery";
    return "/customer";
}