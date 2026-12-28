import "fake-indexeddb/auto";
import { deleteDB, IDBPDatabase, openDB, unwrap } from "idb";
import { IndexedDBStorageDriver } from "../driver/IndexedDB";
import { Collection } from "./Collection";

describe("Collection", () => {
  const user = { userId: "1", name: "Alice" };
  let db: IDBPDatabase;
  let collection: Collection<"userId", never, typeof user>;

  beforeEach(async () => {
    db = await openDB("CollectionTest", 1, {
      upgrade(db) {
        db.createObjectStore("users", { keyPath: "userId" });
      },
    });

    const driver = new IndexedDBStorageDriver(unwrap(db));
    collection = new Collection("users", "userId", driver);
  });

  afterEach(async () => {
    db.close();
    await deleteDB("CollectionTest");
  });

  it("exposes the configured collection name and primary key", () => {
    expect(collection.meta.name).toBe("users");
    expect(collection.meta.primaryKey).toBe("userId");
  });

  it("reads and deletes entries written through the collection", async () => {
    await collection.write.put(user);
    expect(await collection.read.get(user.userId)).toEqual(user);

    await collection.write.delete(user.userId);
    expect(await collection.read.get(user.userId)).toBeUndefined();
  });

  it("keeps observable reads in sync with updates and deletions", async () => {
    await collection.write.put(user);
    const observable = await collection.observableRead.get(user.userId);
    expect(observable.read).toEqual(user);

    const updated = { ...user, name: "Alicia" };
    await collection.write.put(updated);
    expect(observable.read).toEqual(updated);

    await collection.write.delete(user.userId);
    expect(observable.read).toBeUndefined();

    observable.dispose();
  });
});
