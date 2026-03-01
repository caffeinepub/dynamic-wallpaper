import Map "mo:core/Map";
import Text "mo:core/Text";
import Array "mo:core/Array";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

actor {
  include MixinStorage();

  let wallpapers = Map.empty<Text, Storage.ExternalBlob>();

  public shared ({ caller }) func addWallpaper(id : Text, blob : Storage.ExternalBlob) : async () {
    wallpapers.add(id, blob);
  };

  public query ({ caller }) func getAllWallpapers() : async [(Text, Storage.ExternalBlob)] {
    wallpapers.entries().toArray();
  };

  public shared ({ caller }) func removeWallpaper(id : Text) : async () {
    wallpapers.remove(id);
  };
};
