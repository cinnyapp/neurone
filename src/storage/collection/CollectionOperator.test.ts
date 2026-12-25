import { CollectionMeta } from "./CollectionMeta";
import { CollectionOperator } from "./CollectionOperator";

test("CollectionOperator gives subclasses the original metadata and driver", () => {
  class TestOperator extends CollectionOperator<"id"> {
    readonly collectionMeta = this.meta;
    readonly storageDriver = this.driver;
  }

  const meta = new CollectionMeta("users", "id");
  const driver = {
    getEntries: jest.fn(),
    getAllEntries: jest.fn(),
    putEntries: jest.fn(),
    deleteEntries: jest.fn(),
    queryEntries: jest.fn(),
    queryIndexEntries: jest.fn(),
    queryKeys: jest.fn(),
    queryIndexKeys: jest.fn(),
  };

  const operator = new TestOperator(meta, driver);

  expect(operator.collectionMeta).toBe(meta);
  expect(operator.storageDriver).toBe(driver);
});
