<template>
  <v-container grid-list-xs>
    <v-card outlined>
      <v-card-text class="text--primary">
        <v-form ref="search" @submit.prevent="handleSearch">
          <v-row align="center" cols="12" no-gutters>
            <v-col cols="1">
              <div class="text-center">Register date</div>
            </v-col>
            <v-col cols="2">
              <InputDatePeriod
                v-model="search.register_period"
                :showTime="false"
              />
            </v-col>
            <v-col class="text-center" cols="1">
              <div>Branch</div>
            </v-col>
            <v-col class="" cols="2">
              <SelectInput
                v-model="search.branch_id"
                labelName="Select"
                :items="meta.branchList"
                item-text="SHOP_NAME"
                item-value="SHOP_ID"
              />
            </v-col>

            <v-col class="text-right">
              <v-btn color="success" type="submit" outlined>
                <v-icon left>mdi-magnify</v-icon>
                Search
              </v-btn>
              <v-btn class="mr-2" outlined @click="handleResetSearch"
                >Reset</v-btn
              >
            </v-col>
          </v-row>
        </v-form>
        <div class="kpi-row">
          <div class="kpi">
            <div class="kpi-label">สมาชิกทั้งหมด</div>
            <div class="kpi-value">{{ Number(stat.total).toLocaleString() }}</div>
            <div class="kpi-unit">คน</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">ชาย</div>
            <div class="kpi-value">{{ Number(stat.male).toLocaleString() }}</div>
            <div class="kpi-unit">{{ stat.total ? Math.round((stat.male / stat.total) * 100) : 0 }}%</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">หญิง</div>
            <div class="kpi-value">{{ Number(stat.female).toLocaleString() }}</div>
            <div class="kpi-unit">{{ stat.total ? Math.round((stat.female / stat.total) * 100) : 0 }}%</div>
          </div>
        </div>
        <v-row cols="12" class="mt-3 dash-grid">
          <v-col cols="12" md="6">
            <div class="dash-panel">
              <div class="dash-panel-head">
                <span class="dash-title">เพศ</span>
                <span class="dash-total">รวม {{ total_item.gender }} คน</span>
              </div>
              <highcharts ref="genderHighcharts" :options="chartGender" />
            </div>
          </v-col>
          <v-col cols="12" md="6">
            <div class="dash-panel">
              <div class="dash-panel-head">
                <span class="dash-title">ช่วงอายุ</span>
                <span class="dash-total">รวม {{ total_item.age }} คน</span>
              </div>
              <highcharts ref="ageHighcharts" :options="chartAge" />
            </div>
          </v-col>
          <v-col cols="12">
            <div class="dash-panel">
              <div class="dash-panel-head">
                <span class="dash-title">ยอดสมัครสมาชิกรายสาขา</span>
              </div>
              <highcharts ref="branchHighcharts" :options="chartBranch" />
            </div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import input from "~/components/input/";
import select from "~/components/selectbox";
import VueHighcharts from "vue2-highcharts";

const { InputDatePeriod } = input;
const { SelectInput } = select;

const defaultSearch = {
  register_period: {
    start_date: null,
    end_date: null,
  },
  status: null,
  branch_id: null,
};

export default {
  components: {
    InputDatePeriod,
    SelectInput,
    highcharts: VueHighcharts,
  },
  name: "DashboardCustomer",
  data() {
    return {
      loading: false,
      search: { ...defaultSearch },
      meta: { statusList: [], branchList: [] },
      chartGender: {
        title: {
          text: "Gender",
        },
        chart: {
          plotBorderWidth: false,
          plotShadow: false,
          type: "pie",
        },
        series: [
          {
            colorByPoint: true,
            data: [],
          },
        ],
        credits: {
          enabled: false,
        },
      },
      chartAge: {
        chart: {
          type: "bar", // ใช้ 'bar' เพื่อให้เป็นกราฟแท่งแนวนอน
        },
        title: {
          text: "Age",
        },
        xAxis: {
          categories: [], // ช่วงอายุในแกน X
          title: {
            text: null,
          },
        },
        yAxis: {
          min: 0,
          title: {
            text: "จำนวน",
            align: "high",
          },
          labels: {
            overflow: "justify",
          },
        },
        plotOptions: {
          bar: {
            dataLabels: {
              enabled: true, // แสดงค่าบนแท่งกราฟ
            },
          },
        },
        legend: {
          reversed: true, // ให้แสดงข้อมูลจากบนลงล่าง
        },
        credits: {
          enabled: false, // ปิดการแสดงเครดิตของ Highcharts
        },
        series: [
          {
            name: "จำนวน",
            colorByPoint: false,
            data: [], // ข้อมูลตัวเลขสำหรับแต่ละช่วงอายุ
          },
        ],
      },
      chartBranch: {
        chart: {
          type: "column", // ใช้ 'column' สำหรับกราฟแท่งแนวตั้ง
        },
        title: {
          text: "ยอด Register รายสาขา",
        },
        xAxis: {
          categories: [],
          crosshair: true,
        },
        yAxis: {
          min: 0,
          title: {
            text: "จำนวน Register",
          },
          stackLabels: {
            enabled: true,
          },
        },
        plotOptions: {
          column: {
            stacking: "normal", // ทำให้เป็นกราฟแบบซ้อนกัน
            dataLabels: {
              enabled: true, // แสดงค่าบนแท่งกราฟ
            },
          },
        },
        series: [],
      },
      total_item: {
        gender: 0,
        age: 0,
      },
      stat: { total: 0, male: 0, female: 0 },
    };
  },
  methods: {
    async getBranch() {
      try {
        let res = await this.$axios.get(`/shop/get_shop`);
        if (res && res.status) {
          const _data = res.data.data || [];
          this.meta.branchList = _data;
          const defaultSeries = _data.map((v) => {
            return { name: v.SHOP_NAME, data: [] };
          });
          this.chartBranch.series = [...defaultSeries];
        }
      } catch (err) {
        console.error(err);
      }
    },
    async handleLoadDashGender() {
      try {
        let res = await this.$axios.post(`/customer/search_dashboard_gender`, {
          register_period: this.search.register_period
            ? this.search.register_period
            : null,
          branch_id: this.search.branch_id,
        });
        if (res && res.status) {
          this.total_item.gender = res.data.data.total_item || 0;
          const _data = res.data.data.items || [];
          this.stat.total = res.data.data.total_item || 0;
          this.stat.male = (_data.find((v) => v.label === "Male") || {}).value || 0;
          this.stat.female = (_data.find((v) => v.label === "Female") || {}).value || 0;
          const _chartData = _data.map((v) => {
            return { name: v.label, y: v.value };
          });
          const chart = this.$refs.genderHighcharts.chart;
          chart.series[0].setData(_chartData, true);
        }
      } catch (err) {
        console.error(err);
      }
    },
    async handleLoadDashAge() {
      try {
        let res = await this.$axios.post(
          `/customer/search_dashboard_age_range`,
          {
            register_period: this.search.register_period
              ? this.search.register_period
              : null,
            branch_id: this.search.branch_id,
          }
        );
        if (res && res.status) {
          this.total_item.age = res.data.data.total_item || 0;
          const _data = res.data.data.items || [];
          const _chartData = _data.map((v) => {
            return v.value;
          });
          const _xAxis = _data.map((v) => {
            return v.label;
          });
          const chart = this.$refs.ageHighcharts.chart;
          chart.series[0].setData(_chartData, true);
          chart.xAxis[0].update({ categories: _xAxis });
        }
      } catch (err) {
        console.error(err);
      }
    },
    async handleLoadDashBranch() {
      try {
        let res = await this.$axios.post(`/customer/search_dashboard_branch`, {
          register_period: this.search.register_period
            ? this.search.register_period
            : null,
          branch_id: this.search.branch_id,
        });
        if (res && res.status) {
          const _data = res.data.data.items || [];
          let _series = this.meta.branchList;
          _series.forEach((series) => {
            series.data = [];
          });
          _data.forEach((item) => {
            const dataMap = new Map(
              item.value.map((v) => [v.label, parseFloat(v.value)])
            );
            _series.forEach((series) => {
              series.data.push(dataMap.get(series.name) || null);
            });
          });
          const categories = _data.map((v) => {
            return this.$helpers.formatBuddhistDate(v.label, false);
          });
          const chart = this.$refs.branchHighcharts.chart;
          chart.xAxis[0].update({ categories });
          _series.forEach((newSeries, index) => {
            if (chart.series[index]) {
              chart.series[index].setData(newSeries.data, false);
            } else {
              chart.addSeries(newSeries, false);
            }
          });
          this.$refs.branchHighcharts.chart.redraw();
        }
      } catch (err) {
        console.error(err);
      }
    },
    async handleSearch() {
      this.handleLoadDashGender();
      this.handleLoadDashAge();
      this.handleLoadDashBranch();
    },
    handleResetSearch() {
      this.search = { ...defaultSearch };
    },
    initial() {
      this.getBranch();
      this.handleLoadDashGender();
      this.handleLoadDashAge();
      this.handleLoadDashBranch();
    },
  },
  mounted() {
    this.search.register_period = {
      start_date: `${new Date(
        Date.now() -
          new Date().getTimezoneOffset() * 60000 -
          7 * 24 * 60 * 60 * 1000
      )
        .toISOString()
        .substring(0, 10)} 00:00:00`,
      end_date: `${new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
        .toISOString()
        .substring(0, 10)} 23:59:59`,
    };
    this.initial();
  },
};
</script>
