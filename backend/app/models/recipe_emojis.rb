# 選べる目印の絵文字（要件定義書 F-13・6.1）。画面の app/lib/emojis.ts と同じ
# 空の文字は「選ばない」（画面では 🍽️ を出す）
module RecipeEmojis
  GROUPS = {
    "ごはん・パン・めん" => "🍚🍙🍛🍜🍝🍞🥐🥪🍕🍔🌮🍣🍱🥟",
    "肉・魚・卵" => "🍖🍗🥩🥓🐟🐠🍤🦐🦀🦑🥚🍳🍢",
    "野菜・きのこ・豆" => "🥗🥦🥕🥔🍅🥒🌽🍆🫑🥬🧅🍄🫘🥜",
    "汁物・なべ" => "🥣🍲🥘🍵",
    "おやつ・くだもの" => "🍰🍮🍩🍪🍨🍡🍓🍎🍌🍑🍇🍋"
  }.freeze

  ALL = ([""] + GROUPS.values.flat_map(&:grapheme_clusters)).freeze
end
