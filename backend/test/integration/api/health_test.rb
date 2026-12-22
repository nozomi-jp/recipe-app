require "test_helper"

# GET /api/health：裏側とデータベースが動いているかを答える
class Api::HealthTest < ActionDispatch::IntegrationTest
  test "裏側とデータベースが動いていると答え、MySQL の版を返す" do
    get "/api/health"

    assert_response :ok
    assert_equal "ok", json["rails"]
    assert_equal "ok", json["database"]
    assert_match(/\A8\.4\./, json["mysql_version"])
  end
end
