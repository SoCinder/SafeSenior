import API_BASE_URL from "../config";

export default function UserAvatar({ userId, fullName, size = 32, style = {} }) {
  const fallback = fullName?.charAt(0)?.toUpperCase() || "?";

  return (
    <div
      style={{
        width: size,
        height: size,
        minWidth: size,
        borderRadius: "50%",
        overflow: "hidden",
        background: "#e8eaf6",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.4,
        fontWeight: 600,
        color: "#3949ab",
        verticalAlign: "middle",
        ...style,
      }}
    >
      {userId ? (
        <img
          src={`${API_BASE_URL}/api/users/${userId}/profile-picture`}
          alt=""
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          onError={(e) => {
            e.target.style.display = "none";
            e.target.nextSibling.style.display = "";
          }}
        />
      ) : null}
      <span style={{ display: userId ? "none" : "" }}>{fallback}</span>
    </div>
  );
}
