# レシピに「ジャンル」を足す（要件定義書 F-09・6.1）
class AddGenreToRecipes < ActiveRecord::Migration[8.1]
  def change
    # wa＝和風、yo＝洋風、chu＝中華。なしは空の文字
    # 日本語のまま決まりを書くと、schema.rb に書き出したときに文字化けするので、英字の記号で持つ
    add_column :recipes, :genre, :string, limit: 10, null: false, default: "", after: :name

    # 決まった値しか入れられないようにする（NFR-16）
    add_check_constraint :recipes, "genre IN ('', 'wa', 'yo', 'chu')", name: "recipes_genre_choices"
  end
end
