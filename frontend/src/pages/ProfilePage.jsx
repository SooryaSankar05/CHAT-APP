import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Camera, Loader2, Mail, User } from "lucide-react";
import toast from "react-hot-toast";
import { MAX_IMAGE_BYTES } from "../constants";

const ProfilePage = () => {
  const { authUser, isUpdatingProfile, updateProfile } = useAuthStore();
  const [selectedImg, setSelectedImg] = useState(null);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Image must be under 5 MB");
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const base64Image = reader.result;
      setSelectedImg(base64Image);
      await updateProfile({ profilePic: base64Image });
    };
  };

  const rows = [
    { icon: User, label: "Full name", value: authUser.fullName },
    { icon: Mail, label: "Email", value: authUser.email },
  ];

  return (
    <div className="min-h-dvh px-4 pb-10 pt-20">
      <div className="mx-auto max-w-xl space-y-4">
        <div className="card border border-base-300 bg-base-100 shadow-sm">
          <div className="card-body items-center gap-4 text-center">
            <div className="relative">
              <img
                src={selectedImg || authUser.profilePic || "/avatar.png"}
                alt="Your profile photo"
                className="size-28 rounded-full object-cover ring-4 ring-base-200 sm:size-32"
              />
              <label
                className={`btn btn-primary btn-circle btn-sm absolute bottom-1 right-1 focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 ${
                  isUpdatingProfile ? "pointer-events-none" : ""
                }`}
              >
                {isUpdatingProfile ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
                <input
                  type="file"
                  className="sr-only"
                  aria-label="Change photo"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isUpdatingProfile}
                />
              </label>
            </div>
            <div className="min-w-0 max-w-full">
              <h1 className="truncate text-xl font-bold">{authUser.fullName}</h1>
              <p className="text-sm text-base-content/60">
                {isUpdatingProfile ? "Uploading photo..." : "Tap the camera to change your photo"}
              </p>
            </div>
          </div>
        </div>

        <div className="card border border-base-300 bg-base-100 shadow-sm">
          <div className="card-body gap-0 p-0">
            {rows.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 border-b border-base-300 px-5 py-4">
                <Icon className="size-5 shrink-0 text-base-content/50" />
                <div className="min-w-0">
                  <div className="text-xs text-base-content/60">{label}</div>
                  <div className="truncate font-medium">{value}</div>
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between border-b border-base-300 px-5 py-4 text-sm">
              <span className="text-base-content/60">Member since</span>
              <span>{authUser.createdAt && new Date(authUser.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center justify-between px-5 py-4 text-sm">
              <span className="text-base-content/60">Account status</span>
              <span className="badge badge-success badge-sm">Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ProfilePage;
