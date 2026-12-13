# レシピ（カード1枚）
class Recipe < ApplicationRecord
  MAX_INGREDIENTS = 50
  # ジャンル（F-09）。wa＝和風、yo＝洋風、chu＝中華、空の文字＝なし
  GENRES = ["", "wa", "yo", "chu"].freeze

  belongs_to :list
  has_many :ingredients, -> { order(:position, :id) }, dependent: :destroy, inverse_of: :recipe

  # 材料はレシピといっしょに保存する。食材が空の行は保存しない（6.1）
  accepts_nested_attributes_for :ingredients, reject_if: ->(attrs) { attrs["name"].to_s.strip.empty? }

  validates :name, presence: true, length: { maximum: 50 }
  validates :genre, inclusion: { in: GENRES, message: "は和風・洋風・中華・なしから選んでください" }
  validates :servings, numericality: { only_integer: true, in: 1..99, message: "は1〜99の数で入れてください" }, allow_nil: true
  validates :cooking_minutes, numericality: { only_integer: true, in: 1..999, message: "は1〜999の数で入れてください" }, allow_nil: true
  validates :steps, length: { maximum: 4000 }
  validates :memo, length: { maximum: 1000 }
  # 参考リンク：http:// か https:// で始まる URL を1つ（F-12・NFR-09）
  validates :link, length: { maximum: 2000 },
                   format: { with: %r{\Ahttps?://\S+\z}, message: "はhttp://かhttps://で始まるURLを入れてください" },
                   allow_blank: true
  # 目印の絵文字：用意したものから1つ（F-13）
  validates :emoji, inclusion: { in: RecipeEmojis::ALL, message: "は一覧から選んでください" }
  validate :ingredients_not_too_many

  # 新しいレシピは、リストのいちばん下に入れる（F-05）
  before_validation :put_at_bottom, on: :create
  normalizes :link, with: ->(link) { link.strip }

  private

  def put_at_bottom
    return if position.present? || list.nil?

    last = list.recipes.maximum(:position)
    self.position = last.nil? ? 0 : last + 1
  end

  def ingredients_not_too_many
    count = ingredients.reject(&:marked_for_destruction?).size
    errors.add(:ingredients, :too_many, count: MAX_INGREDIENTS) if count > MAX_INGREDIENTS
  end
end
