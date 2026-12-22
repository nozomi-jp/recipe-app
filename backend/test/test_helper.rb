# 自動テストの準備（どのテストでも最初に読む）
# 動かし方：docker compose exec api bin/rails test
ENV["RAILS_ENV"] ||= "test"
require_relative "../config/environment"
require "rails/test_help"

module ActiveSupport
  class TestCase
    # テスト用のデータベース（recipe_app_test）は1つだけなので、テストは1つずつ順に動かす
    parallelize(workers: 1)
  end
end

module ActionDispatch
  class IntegrationTest
    private

    # 返ってきた JSON を、Ruby のハッシュや配列にして返す
    def json
      JSON.parse(response.body)
    end

    # JSON を送る
    def post_json(path, body)
      post path, params: body.to_json, headers: { "Content-Type" => "application/json" }
    end

    def patch_json(path, body)
      patch path, params: body.to_json, headers: { "Content-Type" => "application/json" }
    end
  end
end
