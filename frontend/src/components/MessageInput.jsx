import { useRef, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { Image, Loader2, Send, X } from "lucide-react";
import toast from "react-hot-toast";
import { MAX_IMAGE_BYTES } from "../constants";

const MessageInput = () => {
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const fileInputRef = useRef(null);
  const { sendMessage } = useChatStore();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Image must be under 5 MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if ((!text.trim() && !imagePreview) || isSending) return;

    setIsSending(true);
    try {
      await sendMessage({
        text: text.trim(),
        image: imagePreview,
      });

      // Clear form
      setText("");
      setImagePreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch {
      // the store already showed a toast; keep the text and image for a retry
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="border-t border-base-300 bg-base-100 p-2 sm:p-3">
      {imagePreview && (
        <div className="relative mb-2 ml-1 w-fit">
          <img src={imagePreview} alt="Image to send" className="size-20 rounded-xl border border-base-300 object-cover" />
          <button
            type="button"
            onClick={removeImage}
            className="btn btn-circle btn-xs absolute -right-2 -top-2 border-base-300"
            aria-label="Remove image"
          >
            <X className="size-3" />
          </button>
        </div>
      )}

      <form onSubmit={handleSendMessage} className="flex items-center gap-2">
        <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageChange} />
        <button
          type="button"
          className={`btn btn-ghost btn-circle shrink-0 ${imagePreview ? "text-primary" : "text-base-content/60"}`}
          onClick={() => fileInputRef.current?.click()}
          aria-label="Attach image"
        >
          <Image className="size-5" />
        </button>

        <input
          type="text"
          className="input input-bordered h-11 min-w-0 flex-1 rounded-full"
          placeholder="Type a message..."
          aria-label="Message"
          maxLength={2000}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        <button
          type="submit"
          className="btn btn-primary btn-circle shrink-0"
          disabled={(!text.trim() && !imagePreview) || isSending}
          aria-label="Send"
        >
          {isSending ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5" />}
        </button>
      </form>
    </div>
  );
};
export default MessageInput;
