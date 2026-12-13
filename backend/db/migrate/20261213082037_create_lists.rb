# リスト（列）の表を作る
class CreateLists < ActiveRecord::Migration[8.1]
  def change
    create_table :lists do |t|
      t.string :name, limit: 20, null: false                         # リスト名（1〜20文字）
      t.string :color, limit: 20, null: false, default: "silver"     # 色（決まった7色のどれか）
      t.integer :position, null: false                               # 左からの並び順
      t.timestamps
    end
    add_index :lists, :position

    # データベースでも、決まった7色以外と、空の名前を入れられないようにする（NFR-16）
    add_check_constraint :lists,
      "color IN ('yellow', 'red', 'green', 'blue', 'purple', 'linen', 'silver')",
      name: "lists_color_check"
    add_check_constraint :lists, "CHAR_LENGTH(name) >= 1", name: "lists_name_not_empty"
  end
end
