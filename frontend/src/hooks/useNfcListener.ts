import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { socket } from "@/lib/socket";
import { resolveChannelPath } from "@/lib/channelRouting";

export function useNfcListener() {
  const navigate = useNavigate();

  useEffect(() => {
    function handleTagNumber(tagNumber: string) {
      navigate(resolveChannelPath(tagNumber));
    }

    socket.on("tagNumber", handleTagNumber);
    return () => {
      socket.off("tagNumber", handleTagNumber);
    };
  }, [navigate]);
}
