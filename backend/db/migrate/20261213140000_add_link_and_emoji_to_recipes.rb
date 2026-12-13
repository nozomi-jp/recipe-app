# レシピに「参考リンク」と「目印の絵文字」を足す（要件定義書 F-12・F-13・6.1）
class AddLinkAndEmojiToRecipes < ActiveRecord::Migration[8.1]
  def change
    # 参考リンク。入れないときは空の文字
    add_column :recipes, :link, :string, limit: 2000, null: false, default: "", after: :memo
    # 目印の絵文字。選ばないときは空の文字（画面では 🍽️ を出す）
    add_column :recipes, :emoji, :string, limit: 8, null: false, default: "", after: :link

    # http:// か https:// で始まるものだけ（NFR-09）。javascript: などは入れられない
    add_check_constraint :recipes, "link = '' OR link LIKE 'http://%' OR link LIKE 'https://%'", name: "recipes_link_http"
  end
end
