require "test_helper"

# リストの API（F-01〜F-04・F-14）
class Api::ListsTest < ActionDispatch::IntegrationTest
  setup do
    @main = List.create!(name: "主菜", color: "red", position: 1)
    @staple = List.create!(name: "主食", color: "yellow", position: 0)
  end

  # --- 一覧（GET /api/lists） ---

  test "リストを左から順に、中のレシピと食材の名前といっしょに返す" do
    recipe = @main.recipes.create!(name: "肉じゃが", genre: "wa")
    recipe.ingredients.create!(name: "じゃがいも", amount: "3", unit: "個", position: 0)

    get "/api/lists"

    assert_response :ok
    assert_equal %w[主食 主菜], json.map { |list| list["name"] }
    card = json[1]["recipes"].first
    assert_equal "肉じゃが", card["name"]
    assert_equal "wa", card["genre"]
    assert_equal [ { "name" => "じゃがいも" } ], card["ingredients"]
  end

  # --- 追加（POST /api/lists） ---

  test "リストを追加すると、いちばん右に入る（F-02）" do
    post_json "/api/lists", { list: { name: "デザート", color: "purple" } }

    assert_response :created
    assert_equal "デザート", json["name"]
    assert_equal "purple", json["color"]
    assert_equal 2, json["position"]
  end

  test "色を選ばずに追加すると、白鼠（silver）になる" do
    post_json "/api/lists", { list: { name: "デザート" } }

    assert_response :created
    assert_equal "silver", json["color"]
  end

  test "名前の前後の空白は取りのぞく" do
    post_json "/api/lists", { list: { name: "  デザート  " } }

    assert_response :created
    assert_equal "デザート", json["name"]
  end

  test "名前が空・21文字以上・決まっていない色のときは、保存せずに理由を返す" do
    [
      { name: "", color: "red" },
      { name: "   ", color: "red" },
      { name: "あ" * 21, color: "red" },
      { name: "デザート", color: "black" }
    ].each do |attrs|
      assert_no_difference -> { List.count } do
        post_json "/api/lists", { list: attrs }
      end
      assert_response :unprocessable_content
      assert_not_empty json["errors"], "#{attrs} のときに理由が返っていない"
    end
  end

  # --- 変更（PATCH /api/lists/:id） ---

  test "リストの名前と色を変えられる（F-03）" do
    patch_json "/api/lists/#{@main.id}", { list: { name: "おかず", color: "green" } }

    assert_response :ok
    @main.reload
    assert_equal "おかず", @main.name
    assert_equal "green", @main.color
  end

  test "名前を空にしようとすると、保存せずに理由を返す" do
    patch_json "/api/lists/#{@main.id}", { list: { name: "" } }

    assert_response :unprocessable_content
    assert_equal "主菜", @main.reload.name
  end

  test "ないリストを変えようとすると、404 を返す" do
    patch_json "/api/lists/0", { list: { name: "おかず" } }

    assert_response :not_found
  end

  # --- 削除（DELETE /api/lists/:id） ---

  test "リストを消すと、中のレシピと材料もいっしょに消える（F-04）" do
    recipe = @main.recipes.create!(name: "肉じゃが")
    recipe.ingredients.create!(name: "じゃがいも", position: 0)

    delete "/api/lists/#{@main.id}"

    assert_response :no_content
    assert_not List.exists?(@main.id)
    assert_not Recipe.exists?(recipe.id)
    assert_equal 0, Ingredient.where(recipe_id: recipe.id).count
    assert List.exists?(@staple.id), "ほかのリストまで消えている"
  end

  # --- 並び替え（PATCH /api/lists/:id/move） ---

  test "リストを右端に動かせ、並び順が 0, 1, 2… につけ直される（F-17・AT-43）" do
    side = List.create!(name: "副菜", color: "green", position: 2)
    soup = List.create!(name: "汁物", color: "blue", position: 3)

    patch_json "/api/lists/#{@main.id}/move", { position: 3 }

    assert_response :no_content
    assert_equal %w[主食 副菜 汁物 主菜], List.ordered.map(&:name)
    assert_equal [ 0, 1, 2, 3 ], List.ordered.map(&:position)
    assert_equal [ @staple.id, side.id, soup.id, @main.id ], List.ordered.map(&:id)
  end

  test "リストを左端に動かせる" do
    patch_json "/api/lists/#{@main.id}/move", { position: 0 }

    assert_response :no_content
    assert_equal %w[主菜 主食], List.ordered.map(&:name)
  end

  test "元の場所に戻せる（Ctrl＋Z で使う。F-16・AT-44）" do
    List.create!(name: "副菜", color: "green", position: 2)

    patch_json "/api/lists/#{@main.id}/move", { position: 2 }
    patch_json "/api/lists/#{@main.id}/move", { position: 1 }

    assert_response :no_content
    assert_equal %w[主食 主菜 副菜], List.ordered.map(&:name)
  end

  test "場所に、リストの数より大きい数を送ると、いちばん右に入る" do
    patch_json "/api/lists/#{@staple.id}/move", { position: 99 }

    assert_response :no_content
    assert_equal %w[主菜 主食], List.ordered.map(&:name)
  end

  test "場所がマイナスや数でないときは、動かさずに理由を返す" do
    [ -1, "abc" ].each do |position|
      patch_json "/api/lists/#{@main.id}/move", { position: position }

      assert_response :unprocessable_content
      assert_equal %w[主食 主菜], List.ordered.map(&:name)
    end
  end

  test "ないリストは動かせない" do
    patch_json "/api/lists/0/move", { position: 0 }

    assert_response :not_found
  end
end
